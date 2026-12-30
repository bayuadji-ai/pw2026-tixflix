import Link from "next/link";
import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Beranda | TixFlix",
  description: "Temukan film pilihan dan cek jadwal tayang terbaru di TixFlix.",
};

export default async function Home() {
  const [films, genres, totalFilm, totalStudio] = await Promise.all([
    prisma.film.findMany({
      include: {
        genres: true,
      },
      orderBy: {
        id: "desc",
      },
      take: 8,
    }),
    prisma.genre.findMany({
      include: {
        _count: {
          select: { films: true },
        },
      },
      orderBy: {
        nama: "asc",
      },
    }),
    prisma.film.count(),
    prisma.studio.count(),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid grid-cols-1 gap-8 border border-zinc-200 bg-white p-6 sm:p-10 lg:grid-cols-[1fr_260px] lg:items-center dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400">
            Bioskop &amp; Jadwal Tayang
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-100">
            Pilih film favoritmu di TixFlix
            <span className="text-red-600">.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Cek daftar film yang tersedia, saring berdasarkan genre, lalu lihat
            jam tayang dan sisa kursi studio dengan cepat.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/film"
              className="inline-flex h-11 items-center justify-center bg-zinc-900 px-6 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Jelajahi Katalog Film
            </Link>
            <a
              href="#sedang-tayang"
              className="inline-flex h-11 items-center justify-center border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Lihat Film Terbaru
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <div className="border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {totalFilm}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Film Tersedia
            </p>
          </div>
          <div className="border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {totalStudio}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Studio Aktif
            </p>
          </div>
        </div>
      </section>

      {genres.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex flex-col gap-1 border-b border-zinc-200 pb-3 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Jelajah Genre
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Pilih genre untuk menyaring daftar film di katalog.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/film?genre=${encodeURIComponent(genre.nama)}`}
                className="group flex items-center justify-between gap-2 border border-zinc-200 bg-white px-4 py-3 text-sm transition hover:border-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-300"
              >
                <span className="truncate font-medium text-zinc-900 group-hover:text-red-600 dark:text-zinc-100 dark:group-hover:text-red-400">
                  {genre.nama}
                </span>
                <span className="shrink-0 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {genre._count.films} film
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="sedang-tayang" className="mt-12 scroll-mt-8">
        <div className="mb-6 flex flex-col gap-2 border-b border-zinc-200 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Film Terbaru
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Menampilkan hingga 8 film terbaru dari katalog TixFlix.
            </p>
          </div>

          <Link
            href="/film"
            className="text-sm font-medium text-red-600 hover:underline dark:text-red-400"
          >
            Lihat Semua Film &rarr;
          </Link>
        </div>

        {films.length === 0 ? (
          <div className="border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
              Belum ada film yang tersedia saat ini.
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Silakan cek kembali nanti atau buka halaman katalog.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {films.map((film) => (
              <MovieCard key={film.id} film={film} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-between border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Katalog Lengkap
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Cari film sesuai selera
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Jelajahi seluruh koleksi film TixFlix, cari judul tertentu, lalu
              cek jadwal dan sisa kursi studio.
            </p>
          </div>

          <div className="mt-6">
            <Link
              href="/film"
              className="inline-flex h-10 items-center justify-center bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Buka Katalog &rarr;
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-zinc-200 bg-zinc-900 p-6 text-white sm:p-8 dark:border-zinc-700 dark:bg-zinc-950">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
              Rekomendasi TMDB
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Film Populer Minggu Ini
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              Lihat deretan film populer terbaru dari TMDB sebagai referensi
              tontonan kamu berikutnya.
            </p>
          </div>

          <div className="mt-6">
            <Link
              href="/populer"
              className="inline-flex h-10 items-center justify-center bg-white px-5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200"
            >
              Lihat Film Populer &rarr;
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}