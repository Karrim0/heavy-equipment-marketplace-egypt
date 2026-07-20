import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";
export function Alert({variant="info",className,...props}:HTMLAttributes<HTMLDivElement>&{variant?:"info"|"success"|"error"|"warning"}){return <div className={cn("rounded-xl border px-4 py-3 text-sm leading-7",{
  "border-sky-200 bg-sky-50 text-sky-900":variant==="info",
  "border-emerald-200 bg-emerald-50 text-emerald-900":variant==="success",
  "border-red-200 bg-red-50 text-red-900":variant==="error",
  "border-amber-200 bg-amber-50 text-amber-950":variant==="warning",
},className)} {...props}/>;}
