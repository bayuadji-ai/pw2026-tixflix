import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ambilPopulerTMDB } from "@/lib/tmdb";

export const metadata = {
  title: "Film Populer | TixFlix",
  description: "Daftar film populer global dari The Movie Database (TMDB).",
};

export default async function PopulerPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);
  const {
    results: films,
    page: halamanAktif,
    totalPages,
  } = await ambilPopulerTMDB(page);

  const offsetRank = (halamanAktif - 1) * 20;

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2">
      {/* Header Editorial */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-4 pb-8 pt-10 sm:px-8 sm:pb-10 sm:pt-12 lg:px-12 lg:pt-14">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent sm:text-xs">
                <span className="inline-block size-1.5 bg-primary" />
                Referensi Global · The Movie Database
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black uppercase tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Film Populer
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Peringkat film paling banyak dibicarakan secara global minggu
                ini langsung dari TMDB API sebagai referensi tontonanmu.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground sm:justify-start sm:gap-4 sm:text-xs">
              <span>
                HALAMAN {String(halamanAktif).padStart(2, "0")} /{" "}
                {String(totalPages).padStart(2, "0")}
              </span>
              <Link
                href="/film"
                className="inline-flex h-10 items-center gap-2 border border-border px-4 text-foreground transition hover:border-accent hover:text-accent"
              >
                Katalog Bioskop
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Poster 5 Kolom */}
      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        {films.length === 0 ? (
          <div className="border border-dashed border-border p-8 text-center sm:p-14">
            <p className="font-heading text-lg font-bold text-foreground">
              Data TMDB belum bisa dimuat.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pastikan{" "}
              <code className="font-mono text-accent">TMDB_API_KEY</code> sudah
              terisi di file <code className="font-mono">.env</code>.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4 lg:grid-cols-5">
              {films.map((film, idx) => (
                <article key={film.id} className="group flex flex-col">
                  <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                    <span className="text-muted-foreground">
                      #{String(offsetRank + idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold text-accent">
                      ★ {film.vote_average ? film.vote_average.toFixed(1) : "N/A"}
                    </span>
                  </div>

                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] border border-border bg-muted">
                    {film.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${film.poster_path}`}
                        alt={film.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs uppercase text-muted-foreground">
                        Tanpa Poster
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-heading line-clamp-1 text-sm font-bold tracking-tight text-foreground sm:text-base">
                        {film.title}
                      </h2>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        {film.release_date?.slice(0, 4) || "-"}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {film.overview ||
                        "Sinopsis belum tersedia dalam Bahasa Indonesia."}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Tajam */}
            <div className="mt-10 flex items-center justify-between gap-3 border-t border-border pt-6 sm:mt-14">
              {halamanAktif > 1 ? (
                <Link
                  href={`/populer?page=${halamanAktif - 1}`}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-10 items-center gap-2 border border-border px-3.5 font-mono text-xs uppercase tracking-widest text-foreground transition hover:border-accent hover:text-accent sm:px-5"
                >
                  <ArrowLeft className="size-3.5" />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Link>
              ) : (
                <span className="inline-flex h-10 items-center gap-2 border border-border/50 px-3.5 font-mono text-xs uppercase tracking-widest text-muted-foreground/50 sm:px-5">
                  <ArrowLeft className="size-3.5" />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </span>
              )}

              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {String(halamanAktif).padStart(2, "0")} /{" "}
                {String(totalPages).padStart(2, "0")}
              </span>

              {halamanAktif < totalPages ? (
                <Link
                  href={`/populer?page=${halamanAktif + 1}`}
                  aria-label="Halaman berikutnya"
                  className="inline-flex h-10 items-center gap-2 border border-border px-3.5 font-mono text-xs uppercase tracking-widest text-foreground transition hover:border-accent hover:text-accent sm:px-5"
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              ) : (
                <span className="inline-flex h-10 items-center gap-2 border border-border/50 px-3.5 font-mono text-xs uppercase tracking-widest text-muted-foreground/50 sm:px-5">
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ArrowRight className="size-3.5" />
                </span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Strip Atribusi TMDB */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-6 sm:gap-4 sm:px-8 lg:px-12">
          <img
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="Logo TMDB"
            className="h-4"
          />
          <p className="font-mono text-xs text-muted-foreground">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
        </div>
      </section>
    </main>
  );
}