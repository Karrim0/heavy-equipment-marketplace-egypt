import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function BrandLogo({
  href = "/",
  compact = false,
  inverted = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-3", className)}
      aria-label="العودة إلى الصفحة الرئيسية"
    >
      <Image
        src="/brand/logo-mark.svg"
        width={48}
        height={48}
        alt="شعار سوق المعدات"
        priority
        className="size-11 shrink-0 rounded-[14px] shadow-sm"
      />
      {!compact ? (
        <span className="leading-none">
          <span className={cn("block text-lg font-black", inverted ? "text-white" : "text-[var(--brand-950)]")}>سوق المعدات</span>
          <span className={cn("mt-1 block text-[10px] font-bold", inverted ? "text-slate-300" : "text-slate-500")}>معدات · قطع غيار · خدمات</span>
        </span>
      ) : null}
    </Link>
  );
}
