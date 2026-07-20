"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="container-shell py-16"><Card className="p-10 text-center"><h1 className="text-3xl font-black">تعذر تحميل طلبات السوق</h1><p className="mt-3 text-slate-500">جرّب مرة تانية بعد لحظات.</p><Button className="mt-5" onClick={reset}>إعادة المحاولة</Button></Card></main>;
}
