"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/state";
import { initialActionState } from "@/lib/actions/state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function VerificationForm({ action, hasCompany }: { action: Action; hasCompany: boolean }) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  return <form action={formAction} className="grid gap-4" encType="multipart/form-data">
    <label className="grid gap-2 text-sm font-bold">نوع التوثيق
      <Select name="requestType" defaultValue="individual"><option value="individual">حساب فردي</option><option value="supplier">مورد</option><option value="company" disabled={!hasCompany}>شركة{hasCompany ? "" : " — أضف الشركة أولًا"}</option></Select>
    </label>
    <label className="grid gap-2 text-sm font-bold">المستندات
      <input className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4" type="file" name="documents" accept="application/pdf,image/jpeg,image/png,image/webp" multiple required />
      <small className="font-normal text-slate-500">من 1 إلى 5 ملفات، والحد الأقصى 12MB للملف. المستندات خاصة ولا تظهر للعامة.</small>
    </label>
    <label className="grid gap-2 text-sm font-bold">ملاحظة للفريق
      <Textarea name="userNote" maxLength={1000} placeholder="اشرح طبيعة النشاط أو أي معلومة مهمة للمراجعة." />
    </label>
    {state.status !== "idle" ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
    <Button type="submit" disabled={pending}>{pending ? "جارٍ رفع المستندات..." : "إرسال طلب التوثيق"}</Button>
  </form>;
}
