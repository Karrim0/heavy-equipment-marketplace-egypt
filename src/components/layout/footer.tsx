import Link from "next/link";
import { ArrowUpLeft, Mail, MapPin, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { siteConfig } from "@/lib/config/site";

export function Footer() {
  return (
    <footer className="mt-20 overflow-hidden bg-[var(--brand-950)] text-white">
      <div className="surface-grid">
        <div className="container-shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <BrandLogo inverted />
            <p className="mt-5 max-w-xl text-sm leading-8 text-slate-300">{siteConfig.description} بنظام مراجعة يحمي بيانات التواصل ويجعل الوصول للمعدات والموردين أكثر تنظيمًا.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold text-slate-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"><ShieldCheck className="size-4 text-amber-400" />محتوى خاضع للمراجعة</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"><MapPin className="size-4 text-amber-400" />السوق المصري</span>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-black text-amber-400">روابط سريعة</h2>
            <nav className="mt-4 grid gap-3 text-sm font-bold text-slate-300">
              <Link href="/marketplace" className="hover:text-white">سوق المعدات</Link>
              <Link href="/wanted-requests" className="hover:text-white">طلبات السوق</Link>
              <Link href="/dashboard/equipment/new" className="hover:text-white">بيع معدتك</Link>
              <Link href="/dashboard/requests/new" className="hover:text-white">اطلب قطعة أو خدمة</Link>
            </nav>
          </div>
          <div>
            <h2 className="text-sm font-black text-amber-400">الدعم والثقة</h2>
            <nav className="mt-4 grid gap-3 text-sm font-bold text-slate-300">
              <Link href="/dashboard/reports" className="hover:text-white">الإبلاغ عن محتوى</Link>
              <Link href="/dashboard/verification" className="hover:text-white">توثيق الحساب</Link>
              <Link href="/auth/login" className="inline-flex items-center gap-2 hover:text-white">الدخول إلى حسابك <ArrowUpLeft className="size-4" /></Link>
              <span className="inline-flex items-center gap-2"><Mail className="size-4 text-amber-400" />الدعم داخل المنصة</span>
            </nav>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-shell flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {siteConfig.name}. جميع الحقوق محفوظة.</p>
            <p>منصة متخصصة، وليست موقع إعلانات مبوبة عامًا.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
