import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ambilPopulerTMDB, perkayaDaftarFilmTMDB } from "@/lib/tmdb";
import HeroShowcase from "@/components/HeroShowcase";
import NowShowingGallery from "@/components/NowShowingGallery";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Beranda | TixFlix",
  description: "Jadwal tayang dan pemesanan tiket bioskop TixFlix.",
};

function kunciTanggalWIB(tanggal) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(tanggal));
}

function formatTanggalHeader(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  })
    .format(new Date(tanggal))
    .toUpperCase();
}

function formatTanggalPendek(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

function formatJam(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date(tanggal));
}

export default async function Home() {
  const sekarang = new Date();

  const [filmsDb, genres, totalStudio, populerRes] = await Promise.all([
    prisma.film.findMany({
      include: {
        genres: { orderBy: { nama: "asc" } },
        jadwal: {
          include: {
            studio: true,
            _count: { select: { tiket: true } },
          },
          orderBy: { mulai: "asc" },
        },
      },
      orderBy: { id: "desc" },
      take: 24,
    }),
    prisma.genre.findMany({
      orderBy: { nama: "asc" },
    }),
    prisma.studio.count(),
    ambilPopulerTMDB(1),
  ]);

  // Otomatis perkaya semua film DB dengan poster & backdrop asli dari TMDB
  const films = await perkayaDaftarFilmTMDB(filmsDb);
  const populerTMDB = populerRes.results.slice(0, 5);

  const heroFilms = films.slice(0, 3).map((film) => {
    const jadwalAktif =
      film.jadwal.find((j) => new Date(j.mulai) >= sekarang) || film.jadwal[0];

    return {
      id: film.id,
      judul: film.judul,
      sinopsis: film.sinopsis,
      durasiMenit: film.durasiMenit,
      posterUrl: film.posterUrl,
      backdropUrl: film.backdropUrl,
      thumbUrl: film.thumbUrl,
      genres: film.genres.map((g) => g.nama),
      studioTerdekat: jadwalAktif?.studio?.nama || null,
      jamTerdekat: jadwalAktif ? formatJam(jadwalAktif.mulai) : null,
    };
  });

  // Papan Jadwal: prioritaskan jadwal hari ini, fallback ke jadwal terdekat
  const hariIniKunci = kunciTanggalWIB(sekarang);
  const semuaJadwalMendatang = films.flatMap((film) =>
    film.jadwal
      .filter((j) => new Date(j.mulai) >= sekarang)
      .map((j) => ({ ...j, film })),
  );

  const jadwalHariIni = semuaJadwalMendatang.filter(
    (j) => kunciTanggalWIB(j.mulai) === hariIniKunci,
  );
  const adaJadwalHariIni = jadwalHariIni.length > 0;
  const sumberJadwal = adaJadwalHariIni ? jadwalHariIni : semuaJadwalMendatang;

  const mapJadwalPerFilm = new Map();
  for (const item of sumberJadwal) {
    if (!mapJadwalPerFilm.has(item.film.id)) {
      if (mapJadwalPerFilm.size >= 4) continue;
      mapJadwalPerFilm.set(item.film.id, {
        film: item.film,
        daftar: [],
      });
    }
    const entri = mapJadwalPerFilm.get(item.film.id);
    if (entri.daftar.length < 4) {
      entri.daftar.push(item);
    }
  }
  const barisJadwal = Array.from(mapJadwalPerFilm.values());

  const galeriFilms = films.map((f) => ({
    id: f.id,
    judul: f.judul,
    durasiMenit: f.durasiMenit,
    posterUrl: f.posterUrl,
    genres: f.genres,
  }));

  return (
    <main className="w-full">
      {/* 1. Hero Sinematik Full-Bleed */}
      <HeroShowcase films={heroFilms} />

      {/* 2. Papan Jadwal Tayang */}
      <section
        id="jadwal-tayang"
        className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-16"
      >
        <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 lg:px-12">
          <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-heading text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              {adaJadwalHariIni ? "Jadwal Hari Ini" : "Jadwal Terdekat"}
            </h2>
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {formatTanggalHeader(sekarang)} · {totalStudio} STUDIO AKTIF
            </p>
          </div>

          {barisJadwal.length === 0 ? (
            <div className="py-10 text-sm text-muted-foreground">
              Belum ada jadwal tayang mendatang.{" "}
              <Link href="/film" className="text-accent underline">
                Buka katalog film
              </Link>
              .
            </div>
          ) : (
            <div className="divide-y divide-border">
              {barisJadwal.map(({ film, daftar }) => (
                <div
                  key={film.id}
                  className="flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:justify-between"
                >
                  <Link
                    href={`/film/${film.id}`}
                    className="group flex items-center gap-4"
                  >
                    <div className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-[2px] border border-border bg-muted">
                      {film.posterUrl && (
                        <img
                          src={film.posterUrl}
                          alt={`Poster ${film.judul}`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <div>
                      <h3 className="font-heading text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
                        {film.judul}
                      </h3>
                      <p className="mt-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        {film.genres.map((g) => g.nama).join(", ") || "Umum"} ·{" "}
                        {film.durasiMenit} MNT
                      </p>
                    </div>
                  </Link>

                  <div className="flex flex-wrap gap-3">
                    {daftar.map((item, idx) => {
                      const kapasitas =
                        item.studio.jumlahBaris * item.studio.kursiPerBaris;
                      const sisa = Math.max(0, kapasitas - item._count.tiket);
                      const penuh = sisa === 0;
                      const highlight = idx === 0 && !penuh;

                      return (
                        <Link
                          key={item.id}
                          href={`/film/${film.id}`}
                          className={`group flex min-w-[140px] flex-col border px-4 py-3 transition ${
                            penuh
                              ? "border-border bg-background/40 opacity-50"
                              : highlight
                                ? "border-primary/80 bg-card hover:bg-primary/10"
                                : "border-border bg-card/70 hover:border-accent"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`font-mono text-lg font-bold leading-none ${
                                highlight
                                  ? "text-accent"
                                  : "text-foreground group-hover:text-accent"
                              }`}
                            >
                              {formatJam(item.mulai)}
                            </span>
                            {!adaJadwalHariIni && (
                              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                                {formatTanggalPendek(item.mulai)}
                              </span>
                            )}
                          </div>
                          <span className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                            {item.studio.nama} ·{" "}
                            {penuh ? "Penuh" : `Sisa ${sisa}`}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Galeri Poster Sedang Tayang */}
      <NowShowingGallery films={galeriFilms} genres={genres} />

      {/* 4. Pita Film Populer TMDB Full-Bleed */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 border-y border-border bg-card">
        <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 lg:px-12">
          <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                Referensi Global · TMDB
              </p>
              <h2 className="font-heading mt-1.5 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                Film Populer Minggu Ini
              </h2>
            </div>

            <Link
              href="/populer"
              className="group inline-flex h-10 items-center justify-center gap-2 border border-border px-5 font-mono text-xs uppercase tracking-widest text-foreground transition hover:border-accent hover:text-accent"
            >
              Jelajahi Semua
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {populerTMDB.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {populerTMDB.map((film) => (
                <Link
                  key={film.id}
                  href="/populer"
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[2px] border border-border bg-muted">
                    {film.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${film.poster_path}`}
                        alt={film.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
                        Tanpa Poster
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-accent">
                      ★ {film.vote_average ? film.vote_average.toFixed(1) : "N/A"}
                    </span>
                    <span className="text-muted-foreground">
                      {film.release_date?.slice(0, 4) || "-"}
                    </span>
                  </div>
                  <h3 className="font-heading mt-1 line-clamp-1 text-sm font-bold text-foreground transition-colors group-hover:text-accent">
                    {film.title}
                  </h3>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Intip daftar film populer secara global dari The Movie Database di
              halaman{" "}
              <Link href="/populer" className="text-accent underline">
                Film Populer
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </main>
  );
}