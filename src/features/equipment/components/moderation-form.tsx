"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/actions/state";
import { moderateEquipmentAction } from "../actions";

export function ModerationForm({ listingId }: { listingId: string }) {
  const [state, action] = useActionState(moderateEquipmentAction.bind(null, listingId), initialActionState);
  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-2 font-bold">ملاحظة أو سبب القرار<Textarea name="reason" placeholder="سبب الرفض أو ملاحظة داخلية واضحة" /></label>
      {state.message ? <Alert variant={state.status === "success" ? "success" : "error"}>{state.message}</Alert> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="decision" value="approved">قبول ونشر</Button>
        <Button type="submit" name="decision" value="rejected" variant="outline">رفض الإعلان</Button>
        <Button type="submit" name="decision" value="featured" variant="outline">تمييز</Button>
        <Button type="submit" name="decision" value="unfeatured" variant="ghost">إلغاء التمييز</Button>
        <Button type="submit" name="decision" value="hidden" variant="ghost">إخفاء</Button>
      </div>
    </form>
  );
}
