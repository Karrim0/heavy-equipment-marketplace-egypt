import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
export function buttonVariants({variant="primary",className=""}:{variant?:"primary"|"outline"|"ghost";className?:string}={}){
  return cn("inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50",{
    "bg-amber-400 text-slate-950 hover:bg-amber-500":variant==="primary",
    "border border-slate-300 bg-white hover:bg-slate-100":variant==="outline",
    "hover:bg-slate-100":variant==="ghost",
  },className);
}
export function Button({className,variant="primary",type="button",...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:"primary"|"outline"|"ghost"}){return <button type={type} className={buttonVariants({variant,className})} {...props}/>;}
