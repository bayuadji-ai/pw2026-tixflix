import Link from "next/link";

export default function MovieCard({ film }) {
  return (
    <Link
      href={`/film/${film.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card transition hover:-translate-y-1 hover:border-accent/50"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {film.posterUrl ? (
          <img
            src={film.posterUrl}
            alt={`Poster ${film.judul}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
            Tanpa Poster
          </div>
        )}

        <span className="absolute right-2 top-2 rounded-md bg-black/75 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {film.durasiMenit} mnt
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading line-clamp-1 text-base font-bold text-foreground transition-colors group-hover:text-accent">
          {film.judul}
        </h3>

        {film.genres && film.genres.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {film.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.id}
                className="rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
              >
                {genre.nama}
              </span>
            ))}
          </div>
        )}

        <p className="mt-2.5 line-clamp-2 text-sm text-muted-foreground">
          {film.sinopsis}
        </p>

        <div className="mt-auto pt-4">
          <span className="inline-flex items-center text-sm font-medium text-accent group-hover:underline">
            Lihat Jadwal &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}