import Image from "next/image";

export const metadata = {
  title: "Film Populer | TixFlix",
  description: "Daftar film populer referensi dari TMDB",
};

export default async function PopulerPage() {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB_API_KEY belum diatur di environment variable.");
  }

  const res = await fetch(
    `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=id-ID&page=1`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    throw new Error("Data TMDB gagal dimuat, coba lagi.");
  }

  const data = await res.json();
  const films = data.results || [];

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="border-b-2 border-foreground pb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Referensi TMDB
        </p>
        <h1 className="font-heading mt-1 text-3xl font-black">Film Populer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Daftar film yang sedang populer secara global dari The Movie Database.
        </p>
      </div>

      {films.length === 0 ? (
        <p className="text-muted-foreground">Belum ada data film populer.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {films.map((film) => (
            <article
              key={film.id}
              className="flex flex-col border bg-card transition hover:border-foreground"
            >
              <div className="relative aspect-[2/3] w-full bg-muted">
                {film.poster_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${film.poster_path}`}
                    alt={film.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                    Tanpa Poster
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h2 className="font-heading text-base font-bold leading-snug">
                    {film.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">
                    {film.overview || "Sinopsis belum tersedia."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold">
                  <span>{film.release_date?.slice(0, 4) || "-"}</span>
                  <span className="text-accent">
                    ★ {film.vote_average ? film.vote_average.toFixed(1) : "N/A"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}