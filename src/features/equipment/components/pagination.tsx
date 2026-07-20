import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function Pagination({
  page,
  totalPages,
  searchParams,
  basePath = "/marketplace",
}: {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
  basePath?: string;
}) {
  if (totalPages <= 1) return null;
  const href = (target: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => { if (value && key !== "page") params.set(key, value); });
    params.set("page", String(target));
    return `${basePath}?${params.toString()}`;
  };
  return <nav className="mt-8 flex items-center justify-center gap-3" aria-label="صفحات النتائج">
    {page > 1 ? <Link className={buttonVariants({ variant: "outline" })} href={href(page - 1)}>السابق</Link> : null}
    <span className="rounded-xl bg-white px-4 py-3 text-sm font-black">صفحة {page} من {totalPages}</span>
    {page < totalPages ? <Link className={buttonVariants({ variant: "outline" })} href={href(page + 1)}>التالي</Link> : null}
  </nav>;
}
