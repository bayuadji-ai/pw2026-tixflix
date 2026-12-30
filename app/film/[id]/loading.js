export default function LoadingDetailFilm() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="h-5 w-36 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <section className="grid grid-cols-1 gap-8 border border-zinc-200 bg-white p-5 md:grid-cols-[280px_1fr] md:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="aspect-[2/3] w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <div className="h-6 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-6 w-16 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-6 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <div className="h-10 w-2/3 animate-pulse bg-zinc-200 dark:bg-zinc-800" />

          <div className="mt-4 flex flex-col gap-2.5">
            <div className="h-4 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-full max-w-2xl animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-11/12 max-w-2xl animate-pulse bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-3/4 max-w-xl animate-pulse bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-baseline justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="h-7 w-36 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-16 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <div className="border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 h-5 w-48 animate-pulse bg-zinc-200 dark:bg-zinc-800" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col justify-between border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-2">
                    <div className="h-6 w-24 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-4 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                  <div className="h-5 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <div className="h-4 w-20 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-24 animate-pulse bg-zinc-200 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}