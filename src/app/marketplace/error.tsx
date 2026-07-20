"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MarketplaceError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="container-shell grid min-h-[55vh] place-items-center py-12 text-center"><div><AlertTriangle className="mx-auto size-12 text-amber-600" /><h1 className="mt-4 text-3xl font-black">تعذر تحميل سوق المعدات</h1><p className="mt-2 text-slate-500">راجع الاتصال وإعدادات Supabase، وبعدها جرّب مرة تانية.</p><Button className="mt-5" onClick={reset}>إعادة المحاولة</Button></div></div>;
}
