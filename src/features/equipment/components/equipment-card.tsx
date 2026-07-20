import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock3, MapPin, MoveUpLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { conditionLabels, transactionLabels } from "../constants";
import type { EquipmentCardData } from "../types";
import { formatPrice, getEquipmentImageUrl } from "../utils";

export function EquipmentCard({
  listing,
  href,
  variant = "grid",
}: {
  listing: EquipmentCardData;
  href?: string;
  variant?: "grid" | "list";
}) {
  const image = getEquipmentImageUrl(listing.images[0]?.storage_path);
  const isList = variant === "list";

  return (
    <Card className="group overflow-hidden border-slate-200/80 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[var(--shadow-md)]">
      <Link href={href ?? `/marketplace/${listing.slug}`} className={isList ? "block md:grid md:grid-cols-[330px_1fr]" : "block"}>
        <div className={isList ? "relative min-h-64 overflow-hidden bg-[var(--brand-900)] md:min-h-full" : "relative aspect-[4/3] overflow-hidden bg-[var(--brand-900)]"}>
          <Image
            src={image ?? "/images/banners/marketplace.svg"}
            alt={listing.images[0]?.alt_text ?? listing.title_ar}
            fill
            sizes={isList ? "(max-width: 768px) 100vw, 330px" : "(max-width: 768px) 100vw, 33vw"}
            className={image ? "object-cover transition duration-500 group-hover:scale-105" : "object-cover opacity-90 transition duration-500 group-hover:scale-105"}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="rounded-xl border border-white/15 bg-slate-950/85 px-3 py-1.5 text-xs font-black text-white backdrop-blur">{transactionLabels[listing.transaction_type] ?? listing.transaction_type}</span>
            {listing.is_featured ? <span className="rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 shadow-sm">إعلان مميز</span> : null}
          </div>
          <span className="absolute bottom-3 start-3 grid size-10 translate-y-2 place-items-center rounded-xl bg-white text-slate-950 opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden="true"><MoveUpLeft className="size-5" /></span>
        </div>
        <div className="flex h-full flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-500">
            <span className="rounded-full bg-slate-100 px-2.5 py-1">{listing.category?.name_ar ?? "معدات"}</span>
            {listing.brand ? <span>{listing.brand.name_ar || listing.brand.name}</span> : null}
          </div>
          <h2 className="mt-3 line-clamp-2 min-h-14 text-lg font-black leading-7 text-[var(--brand-950)] sm:text-xl">{listing.title_ar}</h2>
          <p className="mt-3 text-xl font-black text-[var(--brand-950)] sm:text-2xl">{formatPrice(listing.price, listing.currency, listing.price_visibility)}</p>
          <div className="mt-auto grid gap-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-1.5"><MapPin className="size-4 shrink-0 text-amber-700" /><span className="truncate">{listing.governorate?.name_ar}، {listing.city_or_area}</span></span>
              {listing.seller_verification_status === "verified" ? <BadgeCheck className="size-5 shrink-0 text-emerald-600" aria-label="بائع موثق" /> : null}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-slate-700">{conditionLabels[listing.condition] ?? listing.condition}</span>
              {listing.operating_hours !== null ? <span className="flex items-center gap-1"><Clock3 className="size-4 text-slate-400" />{new Intl.NumberFormat("ar-EG").format(listing.operating_hours)} ساعة</span> : null}
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
}
