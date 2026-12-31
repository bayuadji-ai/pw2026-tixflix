import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { perkayaSatuFilmTMDB } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

function formatRupiah(nominal) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

function formatTanggalGrup(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  })
    .format(new Date(tanggal))
    .toUpperCase();
}

function kunciTanggal(tanggal) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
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

export async function generateMetadata({ params }) {
  const { id } = await params;
  const filmId = Number(id);
  if (Number.isNaN(filmId)) return { title: "Film Tidak Ditemukan | TixFlix" };

  const filmDb = await prisma.film.findUnique({
    where: { id: filmId },
    select: { id: true, judul: true, sinopsis: true, posterUrl: true },
  });
  if (!filmDb) return { title: "Film Tidak Ditemukan | TixFlix" };

  const film = await perkayaSatuFilmTMDB(filmDb);

  return {
    title: `${film.judul} | TixFlix`,
    description: film.sinopsis,
  };
}

export default async function DetailFilmPage({ params }) {
  const { id } = await params;
  const filmId = Number(id);
  if (Number.isNaN(filmId)) notFound();

  const filmDb = await prisma.film.findUnique({
    where: { id: filmId },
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
  });

  if (!filmDb) notFound();

  const film = await perkayaSatuFilmTMDB(filmDb);
  const sekarang = new Date();
  const jadwalAktif = film.jadwal.filter((j) => new Date(j.mulai) >= sekarang);

  const grupTanggal = new Map();
  for (const j of jadwalAktif) {
    const key = kunciTanggal(j.mulai);
    if (!grupTanggal.has(key)) {
      grupTanggal.set(key, {
        label: formatTanggalGrup(j.mulai),
        items: [],
      });
    }
    grupTanggal.get(key).items.push(j);
  }
  const daftarHari = Array.from(grupTanggal.values());

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2">
      {/* Banner Backdrop Editorial */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        {(film.backdropUrl || film.posterUrl) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <img
              src={film.backdropUrl || film.posterUrl}
              alt=""
              className={`h-full w-full object-cover object-center ${
                film.backdropUrl ? "opacity-45" : "scale-105 opacity-25 blur-md"
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/60" />
          </div>
        )}

        <div className="relative mx-auto max-w-[1400px] px-4 pb-10 pt-8 sm:px-8 sm:pb-14 sm:pt-10 lg:px-12 lg:pb-16">
          <Link
            href="/film"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition hover:text-foreground sm:text-xs"
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke Katalog
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-8 md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr] lg:gap-12">
            <div className="mx-auto aspect-[2/3] w-full max-w-[200px] overflow-hidden rounded-[4px] border border-white/15 bg-muted shadow-2xl shadow-black/70 sm:max-w-[240px] md:mx-0 md:max-w-none">
              {film.posterUrl ? (
                <img
                  src={film.posterUrl}
                  alt={`Poster ${film.judul}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-mono text-xs uppercase text-muted-foreground">
                  Tanpa Poster
                </div>
              )}
            </div>

            <div className="flex flex-col justify-end text-center md:text-left">
              <p className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent sm:text-xs md:justify-start">
                <span className="inline-block size-1.5 bg-primary" />
                Sedang Tayang
              </p>

              <h1 className="font-heading mt-3 break-words text-3xl font-black uppercase leading-[0.95] tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
                {film.judul}
              </h1>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-300 sm:mt-5 sm:gap-x-3 sm:text-xs md:justify-start">
                <span>{film.durasiMenit} MNT</span>
                {film.tahunRilis && (
                  <>
                    <span className="text-white/25">|</span>
                    <span>{film.tahunRilis}</span>
                  </>
                )}
                {film.tmdbRating && (
                  <>
                    <span className="text-white/25">|</span>
                    <span className="font-semibold text-accent">
                      ★ {film.tmdbRating} TMDB
                    </span>
                  </>
                )}
              </div>

              {film.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                  {film.genres.map((g) => (
                    <Link
                      key={g.id}
                      href={`/film?genre=${encodeURIComponent(g.nama)}`}
                      className="border border-white/15 bg-black/30 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-200 transition hover:border-accent hover:text-accent"
                    >
                      {g.nama}
                    </Link>
                  ))}
                </div>
              )}

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-200/90 sm:mt-6 sm:text-base md:mx-0">
                {film.sinopsis}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Papan Jadwal Tayang per Tanggal */}
      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-heading text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            Jadwal Tayang
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground sm:text-xs">
            PILIH JAM UNTUK MEMILIH KURSI
          </p>
        </div>

        {daftarHari.length === 0 ? (
          <div className="mt-8 border border-dashed border-border p-8 text-center sm:p-12">
            <p className="font-heading text-base font-bold text-foreground">
              Belum ada jadwal tayang tersedia untuk film ini.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Silakan cek kembali nanti atau lihat film lain di katalog.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {daftarHari.map((hari) => (
              <div key={hari.label} className="py-6 sm:py-8">
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent sm:text-xs">
                  {hari.label}
                </h3>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
                  {hari.items.map((j) => {
                    const kapasitas =
                      j.studio.jumlahBaris * j.studio.kursiPerBaris;
                    const sisa = Math.max(0, kapasitas - j._count.tiket);
                    const penuh = sisa === 0;
                    const bookingHref = `/pesan/${j.id}`;

                    return penuh ? (
                      <div
                        key={j.id}
                        className="flex flex-col justify-between border border-border bg-background/50 p-3 opacity-50 sm:p-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                          <span className="font-mono text-lg font-bold text-muted-foreground sm:text-2xl">
                            {formatJam(j.mulai)}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-muted-foreground sm:text-[11px]">
                            PENUH
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-border pt-2 font-mono text-[11px] text-muted-foreground sm:mt-3 sm:pt-2.5 sm:text-xs">
                          <span>{j.studio.nama}</span>
                          <span>{formatRupiah(j.harga)}</span>
                        </div>
                      </div>
                    ) : (
                      <Link
                        key={j.id}
                        href={bookingHref}
                        className="group flex flex-col justify-between border border-border bg-card p-3 transition hover:border-primary hover:bg-primary/5 sm:p-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                          <span className="font-mono text-lg font-bold text-foreground transition-colors group-hover:text-accent sm:text-2xl">
                            {formatJam(j.mulai)}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:text-[11px]">
                            <span className="hidden sm:inline">WIB · </span>
                            Sisa {sisa}
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-border pt-2 font-mono text-[11px] sm:mt-3 sm:pt-2.5 sm:text-xs">
                          <span className="text-muted-foreground">
                            {j.studio.nama}
                          </span>
                          <span className="font-semibold text-foreground">
                            {formatRupiah(j.harga)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}