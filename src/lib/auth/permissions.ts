import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
export async function requireAdmin(){
  const user=await requireUser();
  const supabase=await createClient();
  const {data}=await supabase.from("user_roles").select("role").eq("user_id",user.id).eq("role","admin").maybeSingle();
  if(!data) redirect("/unauthorized");
}
