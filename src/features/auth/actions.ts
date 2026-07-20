"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/actions/state";
import { getPublicEnv } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";
import {
  loginSchema,
  resetSchema,
  signUpSchema,
} from "@/lib/validation/auth";

async function getRequestOrigin(): Promise<string> {
  const headerStore = await headers();

  const origin = headerStore.get("origin");

  if (origin) {
    return origin.replace(/\/$/, "");
  }

  const host =
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host");

  if (host) {
    const protocol =
      headerStore.get("x-forwarded-proto") ??
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");

    return `${protocol}://${host}`;
  }

  return getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
}

function getLoginErrorMessage(code?: string): string {
  switch (code) {
    case "email_not_confirmed":
      return "لازم تأكد بريدك الإلكتروني الأول قبل تسجيل الدخول.";

    case "invalid_credentials":
      return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";

    case "over_request_rate_limit":
      return "حاولت مرات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.";

    default:
      return "تعذر تسجيل الدخول حاليًا.";
  }
}

export async function loginAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message,
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return {
      status: "error",
      message: getLoginErrorMessage(error.code),
    };
  }

  const next = formData.get("next");

  redirect(
    typeof next === "string" && next.startsWith("/")
      ? next
      : "/dashboard",
  );
}

export async function signUpAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message,
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    if (
      error.code === "email_exists" ||
      error.code === "user_already_exists"
    ) {
      return {
        status: "error",
        message: "يوجد حساب مسجل بالفعل بهذا البريد.",
      };
    }

    if (error.code === "over_email_send_rate_limit") {
      return {
        status: "error",
        message: "تم إرسال رسائل كثيرة. انتظر قليلًا ثم حاول مرة أخرى.",
      };
    }

    return {
      status: "error",
      message: "تعذر إنشاء الحساب حاليًا.",
    };
  }

  if (data.session) {
    redirect("/onboarding");
  }

  redirect(
    `/auth/verify-email?email=${encodeURIComponent(parsed.data.email)}`,
  );
}

export async function forgotAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email.includes("@")) {
    return {
      status: "error",
      message: "اكتب بريدًا إلكترونيًا صحيحًا.",
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/auth/reset-password`,
  });

  if (error) {
    return {
      status: "error",
      message: "تعذر إرسال رابط استعادة كلمة المرور.",
    };
  }

  return {
    status: "success",
    message: "لو البريد مسجل، هيوصلك رابط استعادة كلمة المرور.",
  };
}

export async function resetAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resetSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message,
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: "تعذر تحديث كلمة المرور.",
    };
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/");
}