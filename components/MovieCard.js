import Link from "next/link";

export default function MovieCard({ film, index }) {
  const nomor =
    typeof index === "number"
      ? String(index).padStart(2, "0")
      : film.genres?.[0]?.nama || "FILM";

  return (
    <Link href={`/film/${film.id}`} className="group flex flex-col">
      <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>{nomor}</span>
        <span>{film.durasiMenit} MNT</span>
      </div>

      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] border border-border bg-muted">
        {film.posterUrl ? (
          <img
            src={film.posterUrl}
            alt={`Poster ${film.judul}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase text-muted-foreground">
            Tanpa Poster
          </div>
        )}
      </div>

      <div className="mt-3">
        <h3 className="font-heading line-clamp-1 text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
          {film.judul}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
          {film.genres?.length > 0
            ? film.genres.map((g) => g.nama).join(" · ")
            : "Sedang Tayang"}
        </p>
      </div>
    </Link>
  );
}