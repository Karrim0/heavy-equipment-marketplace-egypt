import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock3, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { conditionLabels, transactionLabels } from "../constants";
import type { EquipmentCardData } from "../types";
import { formatPrice, getEquipmentImageUrl } from "../utils";

export function EquipmentCard({ listing, href, variant = "grid" }: { listing: EquipmentCardData; href?: string; variant?: "grid" | "list" }) {
  const image = getEquipmentImageUrl(listing.images[0]?.storage_path);
  return (
    <Card className="group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={href ?? `/marketplace/${listing.slug}`} className={variant === "list" ? "block md:grid md:grid-cols-[300px_1fr]" : "block"}>
        <div className={variant === "list" ? "relative min-h-64 overflow-hidden bg-slate-100 md:min-h-full" : "relative aspect-[4/3] overflow-hidden bg-slate-100"}>
          {image ? (
            <Image src={image} alt={listing.images[0]?.alt_text ?? listing.title_ar} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-300 group-hover:scale-105" />
          ) : (
            <div className="grid h-full place-items-center text-sm font-bold text-slate-400">لا توجد صورة</div>
          )}
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="rounded-lg bg-slate-950/85 px-3 py-1.5 text-xs font-black text-white">{transactionLabels[listing.transaction_type] ?? listing.transaction_type}</span>
            {listing.is_featured ? <span className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950">مميز</span> : null}
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <span>{listing.category?.name_ar ?? "معدات"}</span>
            {listing.brand ? <><span>•</span><span>{listing.brand.name_ar || listing.brand.name}</span></> : null}
          </div>
          <h2 className="mt-2 line-clamp-2 min-h-14 text-lg font-black leading-7 text-slate-900">{listing.title_ar}</h2>
          <p className="mt-3 text-xl font-black text-slate-950">{formatPrice(listing.price, listing.currency, listing.price_visibility)}</p>
          <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5"><MapPin className="size-4" />{listing.governorate?.name_ar}، {listing.city_or_area}</span>
              {listing.seller_verification_status === "verified" ? <BadgeCheck className="size-5 text-emerald-600" aria-label="بائع موثق" /> : null}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span>{conditionLabels[listing.condition] ?? listing.condition}</span>
              {listing.operating_hours !== null ? <span className="flex items-center gap-1"><Clock3 className="size-4" />{new Intl.NumberFormat("ar-EG").format(listing.operating_hours)} ساعة</span> : null}
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
}
