"use client";

import Image from "next/image";
import { useState } from "react";
import type { EquipmentImage } from "../types";
import { getEquipmentImageUrl } from "../utils";

export function EquipmentGallery({ images, title }: { images: EquipmentImage[]; title: string }) {
  const [active, setActive] = useState(0);
  const selected = images[active];
  const url = getEquipmentImageUrl(selected?.storage_path);
  return (
    <div className="grid gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-slate-100">
        {url ? <Image src={url} alt={selected?.alt_text ?? title} fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" /> : <div className="grid h-full place-items-center font-bold text-slate-400">لا توجد صور</div>}
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
          {images.map((image, index) => {
            const thumb = getEquipmentImageUrl(image.storage_path);
            return <button key={image.id} type="button" onClick={() => setActive(index)} className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-100 ${active === index ? "border-amber-500" : "border-transparent"}`}>{thumb ? <Image src={thumb} alt={`${title} ${index + 1}`} fill sizes="120px" className="object-cover" /> : null}</button>;
          })}
        </div>
      ) : null}
    </div>
  );
}
