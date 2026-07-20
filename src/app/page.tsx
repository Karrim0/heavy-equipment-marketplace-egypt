import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Search,
  ShieldCheck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { EquipmentCard } from "@/features/equipment/components/equipment-card";
import { getEquipmentFormOptions, getMarketplaceData } from "@/features/equipment/data";
import { WantedRequestCard } from "@/features/requests/components/request-card";
import { getWantedRequestsData } from "@/features/requests/data";
import { siteConfig } from "@/lib/config/site";

const categoryImages: Record<string, string> = {
  excavators: "/images/categories/excavators.svg",
  loaders: "/images/categories/loaders.svg",
  bulldozers: "/images/categories/bulldozers.svg",
  cranes: "/images/categories/cranes.svg",
  forklifts: "/images/categories/forklifts.svg",
  generators: "/images/categories/generators.svg",
  "diesel-engines": "/images/categories/diesel-engines.svg",
  "spare-parts": "/images/categories/spare-parts.svg",
};

export default async function Home() {
  const [marketplace, wanted, options] = await Promise.all([
    getMarketplaceData({ sort: "newest" }),
    getWantedRequestsData({ sort: "newest" }),
    getEquipmentFormOptions(),
  ]);
  const featured = marketplace.listings.slice(0, 6);
  const latestRequests = wanted.requests.slice(0, 6);
  const popularCategories = options.categories.filter((category) => !category.parent_id).slice(0, 8);

  return (
    <>
      <section className="relative overflow-hidden bg-[var(--brand-950)] text-white">
        <div className="surface-grid absolute inset-0 opacity-80" />
        <div className="absolute -start-32 top-0 size-80 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="container-shell relative grid min-h-[680px] items-center gap-10 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm font-black text-amber-300">
              <ShieldCheck className="size-4" /> منصة مصرية متخصصة للسوق الصناعي
            </div>
            <h1 className="mt-6 text-4xl font-black leading-[1.25] tracking-tight sm:text-6xl lg:text-7xl">{siteConfig.shortDescription}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-slate-300">منصة منظمة تربط أصحاب المعدات والتجار والموردين والعملاء، مع مراجعة المحتوى وحماية بيانات التواصل قبل إتمام أي خطوة.</p>
            <form action="/marketplace" className="mt-8 flex max-w-2xl items-center gap-2 rounded-2xl border border-white/10 bg-white p-2 text-slate-950 shadow-2xl shadow-black/20">
              <Search className="ms-3 size-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input name="q" className="min-w-0 flex-1 bg-transparent px-2 py-2 outline-none" placeholder="ابحث عن حفار، مولد، ماركة أو موديل..." aria-label="البحث في سوق المعدات" />
              <button className={buttonVariants({ className: "h-12 px-6" })} type="submit">بحث</button>
            </form>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard/equipment/new" className={buttonVariants({ className: "h-12 px-7" })}>بيع معدتك</Link>
              <Link href="/dashboard/requests/new" className={buttonVariants({ variant: "outline", className: "h-12 border-white/20 bg-white/5 px-7 text-white hover:bg-white/10" })}>اطلب قطعة أو خدمة</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-slate-300">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-amber-400" /> مراجعة قبل النشر</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-amber-400" /> بيانات تواصل محمية</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-amber-400" /> مناسب للشركات والأفراد</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[620px]">
            <div className="absolute -inset-8 rounded-[40px] bg-amber-400/10 blur-2xl" />
            <Image src="/images/banners/hero-equipment.svg" width={1100} height={760} alt="رسم احترافي لمعدة ثقيلة داخل موقع صناعي" priority className="relative h-auto w-full drop-shadow-2xl" />
            <div className="glass-panel absolute -bottom-5 start-4 rounded-2xl p-4 sm:start-8 sm:p-5">
              <div className="flex items-center gap-4">
                <div className="grid size-12 place-items-center rounded-xl bg-amber-400 text-slate-950"><BadgeCheck className="size-6" /></div>
                <div><p className="text-xs font-bold text-slate-300">سوق منظم وآمن</p><p className="mt-1 font-black">لا بيانات تواصل عامة</p></div>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 bg-white/5">
          <div className="container-shell grid gap-px sm:grid-cols-3">
            {[
              [marketplace.count, "إعلان معدات متاح"],
              [wanted.count, "طلب توريد وخدمة"],
              [popularCategories.length, "تصنيف صناعي رئيسي"],
            ].map(([value, label]) => (
              <div key={String(label)} className="px-6 py-5 text-center sm:border-s sm:border-white/10">
                <strong className="block text-2xl font-black text-amber-400">{new Intl.NumberFormat("ar-EG").format(Number(value))}</strong>
                <span className="mt-1 block text-sm font-bold text-slate-300">{String(label)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell section-shell">
        <SectionHeading
          eyebrow="تصفح حسب النشاط"
          title="أشهر تصنيفات المعدات"
          description="ادخل مباشرة إلى المجال اللي يهمك، من معدات الحفر والرفع إلى المولدات وقطع الغيار."
          action={<Link href="/marketplace" className="hidden items-center gap-2 font-black text-[var(--brand-900)] sm:flex">عرض السوق <ArrowLeft className="size-4" /></Link>}
        />
        <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-4">
          {popularCategories.map((category) => (
            <Link key={category.id} href={`/marketplace?category=${category.slug}`} className="group">
              <Card className="h-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-[var(--shadow-md)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--brand-900)]">
                  <Image
                    src={categoryImages[category.slug] ?? "/images/categories/spare-parts.svg"}
                    alt={category.name_ar}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-black text-[var(--brand-950)]">{category.name_ar}</h3>
                  <p className="mt-1 hidden text-xs leading-6 text-slate-500 sm:block">عرض الإعلانات المتاحة داخل هذا التصنيف</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="container-shell section-shell">
          <SectionHeading
            eyebrow="أحدث الإعلانات المقبولة"
            title="معدات متاحة في السوق"
            description="إعلانات تمت مراجعتها، مع تفاصيل فنية واضحة وصور تساعدك على اتخاذ قرار أفضل."
            action={<Link href="/marketplace" className={buttonVariants({ variant: "outline", className: "hidden sm:inline-flex" })}>عرض الكل</Link>}
          />
          {featured.length ? (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{featured.map((listing) => <EquipmentCard key={listing.id} listing={listing} />)}</div>
          ) : (
            <Card className="mt-9 overflow-hidden p-8 sm:p-10">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_300px]">
                <div><h3 className="text-2xl font-black">السوق جاهز لأول إعلان</h3><p className="mt-3 leading-8 text-slate-500">أضف معدتك وأرسلها للمراجعة لتظهر هنا بعد القبول.</p><Link href="/dashboard/equipment/new" className={buttonVariants({ className: "mt-5" })}>إضافة معدة</Link></div>
                <Image src="/images/banners/marketplace.svg" width={1000} height={620} alt="إضافة معدة إلى السوق" className="w-full" />
              </div>
            </Card>
          )}
        </div>
      </section>

      <section className="container-shell section-shell">
        <SectionHeading
          eyebrow="فرص توريد وخدمات"
          title="أحدث طلبات السوق"
          description="طلبات واضحة من عملاء يبحثون عن معدات وقطع غيار وخدمات فنية داخل مصر."
          action={<Link href="/wanted-requests" className={buttonVariants({ variant: "outline", className: "hidden sm:inline-flex" })}>عرض كل الطلبات</Link>}
        />
        {latestRequests.length ? (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{latestRequests.map((request) => <WantedRequestCard key={request.id} request={request} />)}</div>
        ) : (
          <Card className="mt-9 overflow-hidden p-8 sm:p-10">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_300px]">
              <div><h3 className="text-2xl font-black">ابدأ أول طلب في السوق</h3><p className="mt-3 leading-8 text-slate-500">اطلب قطعة غيار أو معدة أو خدمة، واستقبل عروض الموردين داخل المنصة.</p><Link href="/dashboard/requests/new" className={buttonVariants({ className: "mt-5" })}>إضافة طلب</Link></div>
              <Image src="/images/banners/wanted-requests.svg" width={1000} height={620} alt="نموذج طلب توريد" className="w-full" />
            </div>
          </Card>
        )}
      </section>

      <section className="bg-[var(--brand-950)] text-white">
        <div className="container-shell section-shell">
          <SectionHeading eyebrow="كيف تعمل المنصة؟" title="من الإعلان إلى التواصل بخطوات واضحة" description="تجربة بسيطة تحافظ على جودة المحتوى وخصوصية بيانات المستخدمين." className="[&_h2]:text-white [&_p]:text-slate-300" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              [ClipboardCheck, "أضف التفاصيل", "أدخل بيانات المعدة أو الطلب وارفع صورًا واضحة تساعد على المراجعة."],
              [ShieldCheck, "مراجعة المحتوى", "فريق الإدارة يراجع الإعلان أو الطلب قبل ظهوره في السوق العام."],
              [Headphones, "تواصل منظم", "يتم تسجيل طلبات الاهتمام والتواصل داخل المنصة بدل نشر البيانات للعامة."],
            ].map(([Icon, title, text], index) => (
              <div key={String(title)} className="rounded-[24px] border border-white/10 bg-white/5 p-6">
                <div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-amber-400 text-slate-950"><Icon className="size-6" /></span><span className="text-4xl font-black text-white/10">0{index + 1}</span></div>
                <h3 className="mt-6 text-xl font-black">{String(title)}</h3>
                <p className="mt-3 leading-8 text-slate-300">{String(text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
