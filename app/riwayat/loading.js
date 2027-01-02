export default function LoadingRiwayat() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-white/15" />
          <div className="h-9 w-64 animate-pulse rounded bg-white/15" />
          <div className="h-4 w-72 animate-pulse rounded bg-white/10" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded bg-white/15" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 w-full animate-pulse rounded border border-white/15 bg-white/[0.03]"
          />
        ))}
      </div>
    </main>
  );
}
