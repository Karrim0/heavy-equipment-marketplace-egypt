import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarDays, ImageIcon, MapPin, MessageSquareText, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requestTypeLabels, urgencyLabels } from "../constants";
import type { WantedRequestCardData } from "../types";
import { formatRequestDate } from "../utils";

export function WantedRequestCard({ request, href }: { request: WantedRequestCardData; href?: string }) {
  const image = request.media.find((item) => item.mime_type.startsWith("image/"))?.publicUrl;
  const urgent = request.urgency === "urgent" || request.urgency === "machine_stopped";
  return <Card className="group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
    <Link href={href ?? `/wanted-requests/${request.slug}`} className="block">
      {image ? <div className="relative aspect-[16/8] overflow-hidden bg-slate-100"><Image src={image} alt={request.title_ar} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-300 group-hover:scale-105" /></div> : null}
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-black text-white">{requestTypeLabels[request.request_type] ?? request.request_type}</span>
          <span className={urgent ? "rounded-lg bg-red-100 px-3 py-1.5 text-xs font-black text-red-800" : "rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-900"}>{urgencyLabels[request.urgency] ?? request.urgency}</span>
        </div>
        <p className="mt-4 text-xs font-bold text-slate-500">{request.category?.name_ar ?? "طلبات السوق"}{request.brand ? ` • ${request.brand.name_ar || request.brand.name}` : ""}</p>
        <h2 className="mt-2 line-clamp-2 min-h-14 text-lg font-black leading-7">{request.title_ar}</h2>
        <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
          <span className="flex items-center gap-2"><MapPin className="size-4" />{request.governorate?.name_ar}، {request.delivery_location}</span>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5"><MessageSquareText className="size-4" />{new Intl.NumberFormat("ar-EG").format(request.response_count)} عرض</span>
            <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{formatRequestDate(request.published_at ?? request.created_at)}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5"><Wrench className="size-4" />{request.part_name || request.equipment_model || "تفاصيل داخل الطلب"}</span>
            {request.media.length ? <ImageIcon className="size-4 text-amber-700" aria-label="يوجد صور" /> : null}
          </div>
          {request.owner_verification_status === "verified" ? <span className="flex items-center gap-1.5 font-bold text-emerald-700"><BadgeCheck className="size-4" />صاحب الطلب موثق</span> : null}
        </div>
      </div>
    </Link>
  </Card>;
}
