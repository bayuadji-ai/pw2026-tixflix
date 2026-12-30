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
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          &larr; Kembali ke Katalog
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-8 border border-zinc-200 bg-white p-5 md:grid-cols-[280px_1fr] md:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          {film.posterUrl ? (
            <img
              src={film.posterUrl}
              alt={`Poster ${film.judul}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
              Tanpa Poster
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
              {film.durasiMenit} menit
            </span>

            {film.genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/film?genre=${encodeURIComponent(genre.nama)}`}
                className="border border-zinc-300 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-300"
              >
                {genre.nama}
              </Link>
            ))}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
            {film.judul}
          </h1>

          <div className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Sinopsis
            </h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-zinc-700 dark:text-zinc-300">
              {film.sinopsis}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-baseline justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Jadwal Tayang
          </h2>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {film.jadwal.length} jadwal
          </span>
        </div>

        {jadwalPerHari.length === 0 ? (
          <div className="border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
              Belum ada jadwal tayang untuk film ini.
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Coba cek film lain di katalog atau kembali lagi nanti.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {jadwalPerHari.map(([tanggal, daftar]) => (
              <div
                key={tanggal}
                className="border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-900 dark:text-zinc-100">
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
                            ? "border-zinc-200 bg-zinc-50 opacity-70 dark:border-zinc-800 dark:bg-zinc-950"
                            : "border-zinc-300 bg-white hover:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                              {formatJam(item.mulai)} WIB
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                              {item.studio.nama}
                            </p>
                          </div>

                          <span
                            className={`px-2 py-0.5 text-xs font-medium ${
                              sudahLewat
                                ? "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                                : penuh
                                  ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            }`}
                          >
                            {sudahLewat
                              ? "Selesai"
                              : penuh
                                ? "Penuh"
                                : `Sisa ${sisaKursi} kursi`}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {formatRupiah(item.harga)}
                          </span>

                          {/* Ubah jadi <Link href={`/pesan/${item.id}`}> pas route pemesanan udah siap */}
                          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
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