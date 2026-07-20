import Link from "next/link";
import { ClipboardPlus, Plus, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/current-user";
import { siteConfig } from "@/lib/config/site";
import { buttonVariants } from "@/components/ui/button";
import { NotificationDropdown } from "@/features/trust/components/notification-dropdown";

export async function Header() {
  const user = await getCurrentUser();
  return <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900 text-white"><div className="container-shell flex h-18 items-center justify-between gap-5"><Link href="/" className="flex items-center gap-3 font-black"><span className="grid size-10 place-items-center rounded-xl bg-amber-400 text-slate-950"><ShieldCheck className="size-5" /></span>{siteConfig.name}</Link><nav className="hidden gap-6 text-sm font-semibold md:flex">{siteConfig.navigation.map((item) => <Link key={item.href} href={item.href} className="transition hover:text-amber-400">{item.label}</Link>)}</nav><div className="flex items-center gap-2">{user ? <NotificationDropdown /> : null}<Link href="/dashboard/requests/new" className={buttonVariants({ variant: "outline", className: "hidden h-9 border-white/20 bg-white/5 px-4 text-white hover:bg-white/10 xl:inline-flex" })}><ClipboardPlus className="size-4" />أضف طلب</Link><Link href="/dashboard/equipment/new" className={buttonVariants({ className: "hidden h-9 px-4 sm:inline-flex" })}><Plus className="size-4" />بيع معدتك</Link><Link href={user ? "/dashboard" : "/auth/login"} className={buttonVariants({ variant: "outline", className: "h-9 border-white/20 bg-white/5 px-4 text-white hover:bg-white/10" })}>{user ? "لوحة التحكم" : "تسجيل الدخول"}</Link></div></div></header>;
}
