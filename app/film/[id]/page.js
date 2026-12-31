import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function parseFilmId(rawId) {
  const filmId = Number(rawId);
  if (!Number.isInteger(filmId) || filmId <= 0) return null;
  return filmId;
}

function formatRupiah(nominal) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

function formatTanggal(tanggal) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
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

function kelompokkanJadwal(jadwalList) {
  const grup = new Map();

  for (const item of jadwalList) {
    const kunciTanggal = formatTanggal(item.mulai);
    if (!grup.has(kunciTanggal)) {
      grup.set(kunciTanggal, []);
    }
    grup.get(kunciTanggal).push(item);
  }

  return Array.from(grup.entries());
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const filmId = parseFilmId(id);

  if (!filmId) {
    return {
      title: "Film Tidak Ditemukan | TixFlix",
    };
  }

  const film = await prisma.film.findUnique({
    where: { id: filmId },
    select: { judul: true, sinopsis: true },
  });

  if (!film) {
    return {
      title: "Film Tidak Ditemukan | TixFlix",
    };
  }

  return {
    title: `${film.judul} | TixFlix`,
    description: film.sinopsis,
  };
}

export default async function DetailFilmPage({ params }) {
  const { id } = await params;
  const filmId = parseFilmId(id);

  if (!filmId) {
    notFound();
  }

  const film = await prisma.film.findUnique({
    where: { id: filmId },
    include: {
      genres: {
        orderBy: { nama: "asc" },
      },
      jadwal: {
        include: {
          studio: true,
          _count: {
            select: { tiket: true },
          },
        },
        orderBy: {
          mulai: "asc",
        },
      },
    },
  });

  if (!film) {
    notFound();
  }

  const jadwalPerHari = kelompokkanJadwal(film.jadwal);
  const sekarang = new Date();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/film"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          &larr; Kembali ke Katalog
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-8 border bg-card p-5 md:grid-cols-[280px_1fr] md:p-8">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
          {film.posterUrl ? (
            <img
              src={film.posterUrl}
              alt={`Poster ${film.judul}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              Tanpa Poster
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
              {film.durasiMenit} menit
            </span>

            {film.genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/film?genre=${encodeURIComponent(genre.nama)}`}
                className="border border-input bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-foreground"
              >
                {genre.nama}
              </Link>
            ))}
          </div>

          <h1 className="font-heading mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            {film.judul}
          </h1>

          <div className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-accent">
              Sinopsis
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
              {film.sinopsis}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-baseline justify-between border-b pb-3">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Jadwal Tayang
          </h2>
          <span className="text-sm text-muted-foreground">
            {film.jadwal.length} jadwal
          </span>
        </div>

        {jadwalPerHari.length === 0 ? (
          <div className="border border-dashed bg-card p-10 text-center">
            <p className="text-base font-medium text-foreground">
              Belum ada jadwal tayang untuk film ini.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Coba cek film lain di katalog atau kembali lagi nanti.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {jadwalPerHari.map(([tanggal, daftar]) => (
              <div key={tanggal} className="border bg-card p-5">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-foreground">
                  {tanggal}
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {daftar.map((item) => {
                    const totalKursi =
                      item.studio.jumlahBaris * item.studio.kursiPerBaris;
                    const sisaKursi = Math.max(
                      0,
                      totalKursi - item._count.tiket
                    );
                    const sudahLewat = new Date(item.mulai) < sekarang;
                    const penuh = sisaKursi === 0;
                    const tidakTersedia = sudahLewat || penuh;

                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between border p-4 transition ${
                          tidakTersedia
                            ? "bg-background/60 opacity-60"
                            : "border-input bg-background hover:border-accent/60"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-lg font-bold text-foreground">
                              {formatJam(item.mulai)} WIB
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                              {item.studio.nama}
                            </p>
                          </div>

                          <span
                            className={`px-2 py-0.5 text-xs font-medium ${
                              sudahLewat
                                ? "bg-muted text-muted-foreground"
                                : penuh
                                  ? "bg-destructive/15 text-destructive"
                                  : "bg-emerald-500/15 text-emerald-400"
                            }`}
                          >
                            {sudahLewat
                              ? "Selesai"
                              : penuh
                                ? "Penuh"
                                : `Sisa ${sisaKursi} kursi`}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t pt-3">
                          <span className="text-sm font-semibold text-foreground">
                            {formatRupiah(item.harga)}
                          </span>

                          {/* Ubah jadi <Link href={`/pesan/${item.id}`}> pas route pemesanan udah siap */}
                          <span className="text-xs font-medium text-muted-foreground">
                            {sudahLewat
                              ? "Jadwal lewat"
                              : penuh
                                ? "Kursi habis"
                                : `${totalKursi} kapasitas`}
                          </span>
                        </div>
                      </div>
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