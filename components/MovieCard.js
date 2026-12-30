import Link from "next/link";

export default function MovieCard({ film }) {
  return (
    <Link
      href={`/film/${film.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
        {film.posterUrl ? (
          <img
            src={film.posterUrl}
            alt={`Poster ${film.judul}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
            Tanpa Poster
          </div>
        )}

        <span className="absolute right-2 top-2 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {film.durasiMenit} mnt
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-zinc-900 group-hover:text-red-600 dark:text-zinc-100 dark:group-hover:text-red-400">
          {film.judul}
        </h3>

        {film.genres && film.genres.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {film.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.id}
                className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {genre.nama}
              </span>
            ))}
          </div>
        )}

        <p className="mt-2.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
          {film.sinopsis}
        </p>

        <div className="mt-auto pt-4">
          <span className="inline-flex items-center text-sm font-medium text-red-600 group-hover:underline dark:text-red-400">
            Lihat Jadwal &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}