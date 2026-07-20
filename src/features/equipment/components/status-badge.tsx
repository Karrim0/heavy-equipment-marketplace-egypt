import { cn } from "@/lib/utils/cn";
import { listingStatusLabels } from "../constants";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-3 py-1 text-xs font-black",
      status === "approved" && "bg-emerald-100 text-emerald-800",
      status === "pending_review" && "bg-amber-100 text-amber-900",
      status === "rejected" && "bg-red-100 text-red-800",
      status === "draft" && "bg-slate-100 text-slate-700",
      status === "paused" && "bg-blue-100 text-blue-800",
      status === "sold" && "bg-violet-100 text-violet-800",
      !["approved", "pending_review", "rejected", "draft", "paused", "sold"].includes(status) && "bg-slate-100 text-slate-700",
      className,
    )}>
      {listingStatusLabels[status] ?? status}
    </span>
  );
}
