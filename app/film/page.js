import { prisma } from "@/lib/prisma";
import MovieCard from "@/components/MovieCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Film | TixFlix",
  description: "Jelajahi daftar film yang sedang tayang di TixFlix.",
};

export default async function KatalogFilmPage() {
  const films = await prisma.film.findMany({
    include: {
      genres: true,
    },
    orderBy: {
      id: "desc",
    },
  });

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

      {films.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
          <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            Belum ada film yang tersedia saat ini.
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Silakan cek kembali beberapa saat lagi.
          </p>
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