"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/actions/state";

function Submit() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "جاري الحفظ..." : "حفظ قرار المراجعة"}</Button>;
}

export function WantedRequestModerationForm({ action }: { action: (state: ActionState, formData: FormData) => Promise<ActionState> }) {
  const [state, formAction] = useActionState(action, initialActionState);
  return <Card className="p-5">
    <h2 className="text-xl font-black">قرار المراجعة</h2>
    <form action={formAction} className="mt-5 grid gap-4">
      <Select name="decision" required defaultValue=""><option value="" disabled>اختر القرار</option><option value="approve">قبول ونشر</option><option value="reject">رفض وإرجاع لصاحب الطلب</option><option value="archive">أرشفة الطلب</option></Select>
      <Textarea name="reason" maxLength={1000} placeholder="سبب الرفض أو ملاحظة الإدارة" />
      {state.message ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
      <Submit />
    </form>
  </Card>;
}
