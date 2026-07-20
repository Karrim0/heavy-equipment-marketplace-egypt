import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getNotifications } from "@/features/trust/data";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/features/trust/actions";

export default async function NotificationsPage() {
  const notifications = await getNotifications();
  return <div><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-3xl font-black">الإشعارات</h1><p className="mt-2 text-slate-500">تحديثات الإعلانات والطلبات والعروض والتواصل والتوثيق.</p></div>{notifications.some((item) => !item.read_at) ? <form action={markAllNotificationsReadAction}><Button type="submit" variant="outline">تحديد الكل كمقروء</Button></form> : null}</div>
    {notifications.length ? <div className="mt-7 grid gap-3">{notifications.map((item) => <Card key={item.id} className={`p-5 ${item.read_at ? "opacity-75" : "border-amber-300 bg-amber-50/50"}`}><form action={markNotificationReadAction.bind(null, item.id, item.href)}><button type="submit" className="w-full text-right"><div className="flex items-start justify-between gap-4"><div><h2 className="font-black">{item.title}</h2><p className="mt-2 leading-7 text-slate-600">{item.body}</p></div>{!item.read_at ? <span className="mt-1 size-2 shrink-0 rounded-full bg-amber-500" /> : null}</div><p className="mt-3 text-xs text-slate-400">{new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</p></button></form></Card>)}</div> : <Card className="mt-7 p-10 text-center text-slate-500">لا توجد إشعارات حتى الآن.</Card>}
  </div>;
}
