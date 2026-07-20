import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env/public";
import { createClient } from "@/lib/supabase/server";

export const getCurrentUser=cache(async()=>{
  if(!isSupabaseConfigured()) return null;
  const supabase=await createClient();
  const {data,error}=await supabase.auth.getUser();
  return error ? null : data.user;
});

export async function requireUser(){ const user=await getCurrentUser(); if(!user) redirect("/auth/login?next=/dashboard"); return user; }
