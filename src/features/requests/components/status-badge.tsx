import { cn } from "@/lib/utils/cn";
import { requestStatusLabels, responseStatusLabels } from "../constants";

export function RequestStatusBadge({ status, className }: { status: string; className?: string }) {
  return <span className={cn(
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-black",
    ["published", "receiving_responses"].includes(status) && "bg-emerald-100 text-emerald-800",
    status === "pending_review" && "bg-amber-100 text-amber-900",
    status === "rejected" && "bg-red-100 text-red-800",
    status === "draft" && "bg-slate-100 text-slate-700",
    status === "matched" && "bg-blue-100 text-blue-800",
    status === "fulfilled" && "bg-violet-100 text-violet-800",
    ["cancelled", "expired", "archived"].includes(status) && "bg-slate-200 text-slate-700",
    className,
  )}>{requestStatusLabels[status] ?? status}</span>;
}

export function ResponseStatusBadge({ status, className }: { status: string; className?: string }) {
  return <span className={cn(
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-black",
    status === "accepted" && "bg-emerald-100 text-emerald-800",
    status === "shortlisted" && "bg-blue-100 text-blue-800",
    status === "rejected" && "bg-red-100 text-red-800",
    status === "withdrawn" && "bg-slate-200 text-slate-700",
    ["submitted", "viewed"].includes(status) && "bg-amber-100 text-amber-900",
    className,
  )}>{responseStatusLabels[status] ?? status}</span>;
}
