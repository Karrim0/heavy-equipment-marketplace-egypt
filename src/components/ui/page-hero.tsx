import Image from "next/image";
import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  action?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-[30px] bg-[var(--brand-950)] text-white shadow-[var(--shadow-md)]">
      <div className="surface-grid absolute inset-0 opacity-70" />
      <div className="relative grid items-center gap-6 px-6 py-8 md:grid-cols-[1fr_340px] md:px-9 md:py-10">
        <div className="max-w-2xl">
          <p className="text-sm font-black text-amber-400">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-base leading-8 text-slate-300">{description}</p>
          {action ? <div className="mt-6">{action}</div> : null}
        </div>
        <Image src={image} alt={imageAlt} width={1000} height={620} priority className="mx-auto hidden w-full max-w-[320px] md:block" />
      </div>
    </section>
  );
}
