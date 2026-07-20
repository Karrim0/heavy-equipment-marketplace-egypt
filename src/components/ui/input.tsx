import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
export function Input({className,...props}:InputHTMLAttributes<HTMLInputElement>){return <input className={cn("h-12 w-full rounded-xl border border-slate-300 bg-white px-4 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100",className)} {...props}/>;}
