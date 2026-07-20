import { Alert } from "@/components/ui/alert";
import { createEquipmentAction } from "@/features/equipment/actions";
import { EquipmentForm } from "@/features/equipment/components/equipment-form";
import { getEquipmentFormOptions } from "@/features/equipment/data";
import { requireUser } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";

export default async function NewEquipmentPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: profile }, options] = await Promise.all([
    supabase.from("profiles").select("profile_completed_at").eq("id", user.id).maybeSingle(),
    getEquipmentFormOptions(),
  ]);
  return <div><h1 className="text-3xl font-black">إضافة معدة</h1><p className="mt-2 text-slate-500">اكتب بيانات دقيقة وارفع صور حقيقية لتسريع المراجعة.</p>{!profile?.profile_completed_at ? <Alert variant="warning" className="mt-5">لازم تكمل ملفك الشخصي قبل إنشاء إعلان.</Alert> : <div className="mt-7"><EquipmentForm action={createEquipmentAction} options={options} /></div>}</div>;
}
