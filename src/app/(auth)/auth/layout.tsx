import Image from "next/image";
import { BadgeCheck, LockKeyhole, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Card } from "@/components/ui/card";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-shell grid min-h-[calc(100vh-76px)] items-center gap-8 py-10 lg:grid-cols-[1fr_520px]">
      <section className="relative hidden min-h-[620px] overflow-hidden rounded-[32px] bg-[var(--brand-950)] p-10 text-white shadow-[var(--shadow-md)] lg:flex lg:flex-col">
        <div className="surface-grid absolute inset-0 opacity-80" />
        <div className="relative"><BrandLogo inverted /></div>
        <div className="relative mt-10 max-w-lg">
          <p className="text-sm font-black text-amber-400">دخول آمن إلى سوق المعدات</p>
          <h1 className="mt-4 text-4xl font-black leading-tight">أدر معداتك وطلباتك وعروض الموردين من مكان واحد.</h1>
          <div className="mt-8 grid gap-4 text-sm font-bold text-slate-300">
            <span className="flex items-center gap-3"><ShieldCheck className="size-5 text-amber-400" />حماية بيانات التواصل وعدم عرضها للعامة</span>
            <span className="flex items-center gap-3"><BadgeCheck className="size-5 text-amber-400" />نظام مراجعة وتوثيق للمستخدمين والمحتوى</span>
            <span className="flex items-center gap-3"><LockKeyhole className="size-5 text-amber-400" />جلسات آمنة وصلاحيات منفصلة للمستخدم والأدمن</span>
          </div>
        </div>
        <Image src="/images/banners/auth.svg" width={900} height={620} alt="تسجيل الدخول إلى منصة سوق المعدات" priority className="relative mt-auto w-full max-w-[560px] self-center" />
      </section>
      <Card className="mx-auto w-full max-w-[520px] p-6 sm:p-9">
        <div className="flex justify-center lg:hidden"><BrandLogo /></div>
        {children}
      </Card>
    </div>
  );
}
