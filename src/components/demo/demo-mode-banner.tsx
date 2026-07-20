import Link from "next/link";
import { Database } from "lucide-react";
import { isDemoModeEnabled } from "@/lib/config/demo";

export function DemoModeBanner() {
  if (!isDemoModeEnabled) return null;

  return (
    <div className="border-b border-amber-300/70 bg-amber-50 text-amber-950">
      <div className="container-shell flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2.5 text-center text-sm font-bold">
        <Database className="size-4 shrink-0" aria-hidden="true" />
        <span>المحتوى المعروض حاليًا بيانات تجريبية لتوضيح إمكانيات المنصة.</span>
        <Link href="/marketplace" className="font-black underline underline-offset-4">تصفح النموذج</Link>
      </div>
    </div>
  );
}
