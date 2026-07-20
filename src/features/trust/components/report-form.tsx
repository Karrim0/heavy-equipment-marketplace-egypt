"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/state";
import { initialActionState } from "@/lib/actions/state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { reportReasonLabels } from "../constants";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

export function ReportForm({ action, disabled = false }: { action: Action; disabled?: boolean }) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  if (disabled) return <Alert variant="info">قدمت بلاغًا مفتوحًا على هذا المحتوى بالفعل.</Alert>;
  return <details className="rounded-xl border border-slate-200 bg-white p-4">
    <summary className="cursor-pointer font-black text-red-700">الإبلاغ عن المحتوى</summary>
    <form action={formAction} className="mt-4 grid gap-3">
      <label className="grid gap-2 text-sm font-bold">سبب البلاغ
        <Select name="reason" defaultValue="suspicious_content">{Object.entries(reportReasonLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Select>
      </label>
      <label className="grid gap-2 text-sm font-bold">تفاصيل إضافية
        <Textarea name="details" maxLength={1600} placeholder="اكتب تفاصيل تساعد فريق المراجعة بدون بيانات شخصية." />
      </label>
      {state.status !== "idle" ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
      <Button type="submit" variant="outline" disabled={pending}>{pending ? "جارٍ الإرسال..." : "إرسال البلاغ"}</Button>
    </form>
  </details>;
}
