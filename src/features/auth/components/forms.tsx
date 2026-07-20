"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { initialActionState, type ActionState } from "@/lib/actions/state";
import { loginAction,signUpAction,forgotAction,resetAction } from "@/features/auth/actions";
function Submit({label}:{label:string}){const{pending}=useFormStatus();return <Button type="submit" disabled={pending} className="w-full">{pending?"جاري التنفيذ...":label}</Button>}
function Message({state}:{state:ActionState}){return state.message?<Alert variant={state.status==="success"?"success":"error"}>{state.message}</Alert>:null}
export function LoginForm({next}:{next?:string}){const[state,action]=useActionState(loginAction,initialActionState);return <form action={action} className="grid gap-4"><input type="hidden" name="next" value={next??"/dashboard"}/><label className="grid gap-2 font-bold">البريد الإلكتروني<Input name="email" type="email" required/></label><label className="grid gap-2 font-bold">كلمة المرور<Input name="password" type="password" required/></label><Message state={state}/><Submit label="تسجيل الدخول"/></form>}
export function SignUpForm(){const[state,action]=useActionState(signUpAction,initialActionState);return <form action={action} className="grid gap-4"><label className="grid gap-2 font-bold">الاسم<Input name="fullName" required/></label><label className="grid gap-2 font-bold">البريد<Input name="email" type="email" required/></label><label className="grid gap-2 font-bold">كلمة المرور<Input name="password" type="password" minLength={8} required/></label><label className="grid gap-2 font-bold">تأكيد كلمة المرور<Input name="confirmPassword" type="password" minLength={8} required/></label><Message state={state}/><Submit label="إنشاء الحساب"/></form>}
export function ForgotForm(){const[state,action]=useActionState(forgotAction,initialActionState);return <form action={action} className="grid gap-4"><label className="grid gap-2 font-bold">البريد<Input name="email" type="email" required/></label><Message state={state}/><Submit label="إرسال رابط الاستعادة"/></form>}
export function ResetForm(){const[state,action]=useActionState(resetAction,initialActionState);return <form action={action} className="grid gap-4"><label className="grid gap-2 font-bold">كلمة المرور الجديدة<Input name="password" type="password" minLength={8} required/></label><label className="grid gap-2 font-bold">التأكيد<Input name="confirmPassword" type="password" required/></label><Message state={state}/><Submit label="حفظ كلمة المرور"/></form>}
