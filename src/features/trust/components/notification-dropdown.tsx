import Link from "next/link";
import { Bell } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getNotificationHeaderData } from "../data";
import { markAllNotificationsReadAction, markNotificationReadAction } from "../actions";

export async function NotificationDropdown() {
  const { notifications, unreadCount } = await getNotificationHeaderData();
  return <details className="relative">
    <summary className="relative grid size-10 cursor-pointer list-none place-items-center rounded-xl border border-white/20 bg-white/5 hover:bg-white/10" aria-label="الإشعارات">
      <Bell className="size-5" />
      {unreadCount ? <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-slate-950">{unreadCount > 99 ? "99+" : unreadCount}</span> : null}
    </summary>
    <div className="absolute end-0 top-12 z-50 w-[min(92vw,380px)] rounded-2xl border border-slate-200 bg-white p-3 text-slate-950 shadow-2xl">
      <div className="flex items-center justify-between gap-3 px-2 py-2"><strong>الإشعارات</strong>{unreadCount ? <form action={markAllNotificationsReadAction}><Button type="submit" variant="ghost" className="h-8 px-2 text-xs">تحديد الكل كمقروء</Button></form> : null}</div>
      <div className="grid max-h-96 gap-1 overflow-y-auto">{notifications.length ? notifications.map((item) => <form key={item.id} action={markNotificationReadAction.bind(null, item.id, item.href)}><button type="submit" className={`w-full rounded-xl p-3 text-right hover:bg-slate-100 ${item.read_at ? "opacity-70" : "bg-amber-50"}`}><span className="block text-sm font-black">{item.title}</span><span className="mt-1 line-clamp-2 block text-xs leading-5 text-slate-600">{item.body}</span></button></form>) : <p className="p-5 text-center text-sm text-slate-500">لا توجد إشعارات بعد.</p>}</div>
      <Link href="/dashboard/notifications" className={buttonVariants({ variant: "outline", className: "mt-3 h-9 w-full" })}>كل الإشعارات</Link>
    </div>
  </details>;
}
