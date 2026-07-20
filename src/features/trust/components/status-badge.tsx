import { cn } from "@/lib/utils/cn";
import { leadStatusLabels, reportStatusLabels, verificationStatusLabels } from "../constants";

export function TrustStatusBadge({ status, kind = "lead" }: { status: string; kind?: "lead" | "report" | "verification" }) {
  const labels = kind === "report" ? reportStatusLabels : kind === "verification" ? verificationStatusLabels : leadStatusLabels;
  const success = ["approved", "verified", "contact_released", "resolved"].includes(status);
  const danger = ["rejected", "dismissed", "suspended"].includes(status);
  const muted = ["closed", "cancelled"].includes(status);
  return <span className={cn("inline-flex rounded-lg px-3 py-1.5 text-xs font-black", success && "bg-emerald-100 text-emerald-800", danger && "bg-red-100 text-red-800", muted && "bg-slate-200 text-slate-700", !success && !danger && !muted && "bg-amber-100 text-amber-900")}>{labels[status] ?? status}</span>;
}
