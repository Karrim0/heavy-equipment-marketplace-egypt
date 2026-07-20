import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarDays, ImageIcon, MapPin, MessageSquareText, MoveUpLeft, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requestTypeLabels, urgencyLabels } from "../constants";
import type { WantedRequestCardData } from "../types";
import { formatRequestDate } from "../utils";

export function WantedRequestCard({ request, href }: { request: WantedRequestCardData; href?: string }) {
  const image = request.media.find((item) => item.mime_type.startsWith("image/"))?.publicUrl;
  const urgent = request.urgency === "urgent" || request.urgency === "machine_stopped";

  return (
    <Card className="group overflow-hidden border-slate-200/80 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[var(--shadow-md)]">
      <Link href={href ?? `/wanted-requests/${request.slug}`} className="block">
        <div className="relative aspect-[16/8] overflow-hidden bg-[var(--brand-900)]">
          <Image
            src={image ?? "/images/banners/wanted-requests.svg"}
            alt={request.title_ar}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className={image ? "object-cover transition duration-500 group-hover:scale-105" : "object-cover opacity-90 transition duration-500 group-hover:scale-105"}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
          <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-xl border border-white/15 bg-slate-950/85 px-3 py-1.5 text-xs font-black text-white backdrop-blur">{requestTypeLabels[request.request_type] ?? request.request_type}</span>
            <span className={urgent ? "rounded-xl bg-red-100 px-3 py-1.5 text-xs font-black text-red-800" : "rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-900"}>{urgencyLabels[request.urgency] ?? request.urgency}</span>
          </div>
          <span className="absolute bottom-3 start-3 grid size-10 translate-y-2 place-items-center rounded-xl bg-white text-slate-950 opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true"><MoveUpLeft className="size-5" /></span>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-extrabold text-slate-500">{request.category?.name_ar ?? "طلبات السوق"}{request.brand ? ` • ${request.brand.name_ar || request.brand.name}` : ""}</p>
          <h2 className="mt-2 line-clamp-2 min-h-14 text-lg font-black leading-7 text-[var(--brand-950)] sm:text-xl">{request.title_ar}</h2>
          <div className="mt-4 grid gap-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <span className="flex items-center gap-2"><MapPin className="size-4 shrink-0 text-amber-700" />{request.governorate?.name_ar}، {request.delivery_location}</span>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5"><MessageSquareText className="size-4 text-slate-400" />{new Intl.NumberFormat("ar-EG").format(request.response_count)} عرض</span>
              <span className="flex items-center gap-1.5"><CalendarDays className="size-4 text-slate-400" />{formatRequestDate(request.published_at ?? request.created_at)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-1.5"><Wrench className="size-4 shrink-0 text-slate-400" /><span className="truncate">{request.part_name || request.equipment_model || "تفاصيل داخل الطلب"}</span></span>
              {request.media.length ? <ImageIcon className="size-4 shrink-0 text-amber-700" aria-label="يوجد صور" /> : null}
            </div>
            {request.owner_verification_status === "verified" ? <span className="flex items-center gap-1.5 font-bold text-emerald-700"><BadgeCheck className="size-4" />صاحب الطلب موثق</span> : null}
          </div>
        </div>
      </Link>
    </Card>
  );
}
