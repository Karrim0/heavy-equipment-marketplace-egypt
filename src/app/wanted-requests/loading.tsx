export default function Loading() {
  return <main className="container-shell py-10"><div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200" /><div className="mt-7 h-44 animate-pulse rounded-2xl bg-white" /><div className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-2xl bg-white" />)}</div></main>;
}
