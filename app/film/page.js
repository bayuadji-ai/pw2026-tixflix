import Link from "next/link";
import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Film | TixFlix",
  description: "Jelajahi daftar film yang sedang tayang di TixFlix.",
};

function buatUrlFilter(qBaru, genreBaru) {
  const sp = new URLSearchParams();
  if (qBaru) sp.set("q", qBaru);
  if (genreBaru) sp.set("genre", genreBaru);
  const qs = sp.toString();
  return qs ? `/film?${qs}` : "/film";
}

export default async function KatalogFilmPage({ searchParams }) {
  const params = await searchParams;
  const q = typeof params?.q === "string" ? params.q.trim() : "";
  const genreAktif =
    typeof params?.genre === "string" ? params.genre.trim() : "";

  const where = {};

  if (q) {
    where.judul = {
      contains: q,
      mode: "insensitive",
    };
  }

  if (genreAktif) {
    where.genres = {
      some: {
        nama: {
          equals: genreAktif,
          mode: "insensitive",
        },
      },
    };
  }

  const [genres, films] = await Promise.all([
    prisma.genre.findMany({
      orderBy: {
        nama: "asc",
      },
    }),
    prisma.film.findMany({
      where,
      include: {
        genres: true,
      },
      orderBy: {
        id: "desc",
      },
    }),
  ]);

  const adaFilter = Boolean(q || genreAktif);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Katalog Film
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Temukan film pilihan dan lihat jadwal tayang yang tersedia di TixFlix.
        </p>
      </div>

      <section className="mb-8 flex flex-col gap-4 border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <form
          key={`${q}-${genreAktif}`}
          action="/film"
          method="GET"
          className="flex flex-col gap-3 sm:flex-row"
        >
          {genreAktif && (
            <input type="hidden" name="genre" value={genreAktif} />
          )}

          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Cari judul film..."
            aria-label="Cari judul film"
            className="h-10 flex-1 border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-300"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 cursor-pointer bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Cari
            </button>

            {adaFilter && (
              <Link
                href="/film"
                className="inline-flex h-10 items-center justify-center border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Reset
              </Link>
            )}
          </div>
        </form>

        {genres.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Genre:
            </span>

            <Link
              href={buatUrlFilter(q, "")}
              className={`border px-3 py-1 text-xs font-medium transition ${
                !genreAktif
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-500"
              }`}
            >
              Semua
            </Link>

            {genres.map((genre) => {
              const aktif =
                genre.nama.toLowerCase() === genreAktif.toLowerCase();

              return (
                <Link
                  key={genre.id}
                  href={buatUrlFilter(q, genre.nama)}
                  className={`border px-3 py-1 text-xs font-medium transition ${
                    aktif
                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                      : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-500"
                  }`}
                >
                  {genre.nama}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {adaFilter && (
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          Menampilkan{" "}
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {films.length}
          </span>{" "}
          film
          {q && (
            <>
              {" "}
              untuk pencarian{" "}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                &ldquo;{q}&rdquo;
              </span>
            </>
          )}
          {genreAktif && (
            <>
              {" "}
              di genre{" "}
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {genreAktif}
              </span>
            </>
          )}
          .
        </p>
      )}

      {films.length === 0 ? (
        <div className="border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
          <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            {adaFilter
              ? "Film yang kamu cari tidak ditemukan."
              : "Belum ada film yang tersedia saat ini."}
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {adaFilter
              ? "Coba ubah kata kunci pencarian atau pilih genre lain."
              : "Silakan cek kembali beberapa saat lagi."}
          </p>
          {adaFilter && (
            <Link
              href="/film"
              className="mt-4 inline-flex items-center border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Lihat Semua Film
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {films.map((film) => (
            <MovieCard key={film.id} film={film} />
          ))}
        </div>
      )}
    </main>
  );
}