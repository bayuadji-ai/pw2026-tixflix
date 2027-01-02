export default function LoadingPesanJadwal() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="space-y-3 border-b border-white/15 pb-6">
        <div className="h-3 w-36 animate-pulse rounded bg-white/15" />
        <div className="h-9 w-72 animate-pulse rounded bg-white/15" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-white/10" />
      </div>

      <div className="rounded border border-white/15 bg-black/50 p-6 space-y-6">
        <div className="h-8 w-full animate-pulse rounded bg-white/10" />
        <div className="mx-auto flex w-fit flex-col gap-2">
          {Array.from({ length: 5 }).map((_, rowIdx) => (
            <div
              key={rowIdx}
              className="flex gap-1.5"
            >
              {Array.from({ length: 8 }).map((__, seatIdx) => (
                <div
                  key={seatIdx}
                  className="h-9 w-11 animate-pulse rounded bg-white/10"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="h-24 w-full animate-pulse rounded border border-white/15 bg-white/[0.03]" />
    </main>
  );
}
