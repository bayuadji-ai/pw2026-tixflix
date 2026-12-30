export default function LoadingPopuler() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="space-y-2 border-b-2 border-foreground pb-4">
        <div className="h-4 w-28 animate-pulse bg-muted" />
        <div className="h-9 w-56 animate-pulse bg-muted" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="border bg-card">
            <div className="aspect-[2/3] w-full animate-pulse bg-muted" />
            <div className="space-y-2 p-4">
              <div className="h-5 w-3/4 animate-pulse bg-muted" />
              <div className="h-3 w-full animate-pulse bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}