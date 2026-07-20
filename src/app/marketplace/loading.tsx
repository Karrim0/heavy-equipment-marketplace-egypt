export default function Loading() {
  return <div className="container-shell py-10"><div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200" /><div className="mt-8 h-52 animate-pulse rounded-2xl bg-white" /><div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-96 animate-pulse rounded-2xl bg-white" />)}</div></div>;
}
