import type { TextareaHTMLAttributes } from "react";
export function Textarea(props:TextareaHTMLAttributes<HTMLTextAreaElement>){return <textarea className="min-h-32 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" {...props}/>;}
