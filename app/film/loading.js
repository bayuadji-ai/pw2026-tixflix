export default function LoadingKatalogFilm() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3">
        <div className="h-9 w-48 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-80 max-w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <section className="mb-8 flex flex-col gap-4 border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="h-10 flex-1 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-24 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-6 w-16 animate-pulse bg-zinc-200 dark:bg-zinc-800"
            />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col overflow-hidden border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="aspect-[2/3] w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="flex flex-col gap-2.5 p-4">
              <div className="h-5 w-3/4 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex gap-1.5">
                <div className="h-5 w-14 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-5 w-16 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-4 w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-5/6 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
              <div className="mt-2 h-4 w-24 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}