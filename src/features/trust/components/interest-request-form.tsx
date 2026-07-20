"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/state";
import { initialActionState } from "@/lib/actions/state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function InterestRequestForm({ action, compact = false }: { action: Action; compact?: boolean }) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  return <form action={formAction} className="grid gap-3">
    <label className="grid gap-2 text-sm font-bold">رسالة طلب التواصل
      <Textarea name="message" required minLength={10} maxLength={1200} className={compact ? "min-h-24" : undefined} placeholder="عرّف بنفسك باختصار واشرح سبب اهتمامك بدون كتابة رقم هاتف أو بريد." />
    </label>
    {state.status !== "idle" ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
    <Button type="submit" disabled={pending} className="w-full">{pending ? "جارٍ الإرسال..." : "طلب تواصل"}</Button>
  </form>;
}
