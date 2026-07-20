export default function Loading() {
  return <div><div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" /><div className="mt-7 grid gap-6 xl:grid-cols-2">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-96 animate-pulse rounded-2xl bg-white" />)}</div></div>;
}
