import type { SelectHTMLAttributes } from "react";
export function Select(props:SelectHTMLAttributes<HTMLSelectElement>){return <select className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" {...props}/>;}
