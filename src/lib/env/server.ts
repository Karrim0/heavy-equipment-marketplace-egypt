import { z } from "zod";
import { getPublicEnv } from "@/lib/env/public";
export function getServerEnv() {
  return { ...getPublicEnv(), SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).parse(process.env.SUPABASE_SERVICE_ROLE_KEY) };
}
