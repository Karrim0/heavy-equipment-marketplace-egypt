import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "user" | "moderator" | "admin";

export async function getCurrentRoles(): Promise<AppRole[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
  return (data ?? []).map((item: { role: string }) => item.role as AppRole);
}

export async function hasRole(role: AppRole): Promise<boolean> {
  const roles = await getCurrentRoles();
  return roles.includes(role);
}

export async function requireAdmin() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) redirect("/unauthorized");
  return user;
}
