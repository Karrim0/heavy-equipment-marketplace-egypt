import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { setUserAccountStatusAction } from "@/features/trust/actions";
import { getAdminUsers } from "@/features/trust/data";
import { TrustStatusBadge } from "@/features/trust/components/status-badge";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const query = await searchParams;
  const users = await getAdminUsers();
  return <div><h1 className="text-3xl font-black">المستخدمون والحسابات</h1><p className="mt-2 text-slate-500">مراجعة حالة الحساب، التوثيق، وإيقاف النشاط المخالف.</p>{query.updated ? <Alert variant="success" className="mt-5">تم تحديث حالة الحساب.</Alert> : null}{query.error ? <Alert variant="error" className="mt-5">تعذر تحديث الحساب. اكتب سببًا واضحًا عند الإيقاف.</Alert> : null}
    <div className="mt-7 grid gap-4">{users.map((user) => <Card key={user.id} className="p-5"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-start"><div><div className="flex flex-wrap items-center gap-2"><span className={user.account_status === "active" ? "rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-800" : "rounded-lg bg-red-100 px-3 py-1.5 text-xs font-black text-red-800"}>{user.account_status === "active" ? "نشط" : "موقوف"}</span><TrustStatusBadge kind="verification" status={user.verification_status} />{user.roles.map((role) => <span key={role} className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-black text-white">{role}</span>)}</div><h2 className="mt-3 text-xl font-black">{user.full_name || "مستخدم بدون اسم"}</h2><p className="mt-1 font-mono text-xs text-slate-500">{user.id}</p>{user.phone ? <p className="mt-2 text-sm" dir="ltr">{user.phone}</p> : null}{user.suspension_reason ? <Alert variant="error" className="mt-3">{user.suspension_reason}</Alert> : null}</div><form className="grid min-w-72 gap-2"><Input name="reason" placeholder="سبب الإيقاف" />{user.account_status === "active" ? <Button formAction={setUserAccountStatusAction.bind(null, user.id, "suspended")} type="submit" variant="ghost" className="text-red-700">إيقاف الحساب</Button> : <Button formAction={setUserAccountStatusAction.bind(null, user.id, "active")} type="submit">تنشيط الحساب</Button>}</form></div></Card>)}</div>
  </div>;
}
