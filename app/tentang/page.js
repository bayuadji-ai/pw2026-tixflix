import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ambilNowPlayingTMDB } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tentang | TixFlix",
  description: "Profil bioskop TixFlix, tim pengembang, dan atribusi TMDB.",
};

const tim = [
  {
    nama: "Bayu",
    divisi: "INFRA & CORE",
    peran: "Auth, Role, Layout, Studio, Deploy",
  },
  {
    nama: "Rafi",
    divisi: "EDITORIAL & API",
    peran: "Beranda, Katalog, Detail Film, Tentang, TMDB",
  },
  {
    nama: "Rian",
    divisi: "KATALOG & DATA",
    peran: "CRUD Film & Genre, REST API",
  },
  {
    nama: "Kevin",
    divisi: "PENJADWALAN",
    peran: "CRUD Jadwal, Ringkasan Admin",
  },
  {
    nama: "Bagas",
    divisi: "PEMESANAN",
    peran: "Pilih Kursi, Pemesanan, Riwayat",
  },
];

const alur = [
  {
    no: "01",
    judul: "Pilih Film & Jadwal",
    isi: "Cek koleksi yang lagi tayang, saring genre favorit, lalu tentuin jam serta studio.",
  },
  {
    no: "02",
    judul: "Tentukan Kursi Studio",
    isi: "Pantau sisa kursi langsung dari denah studio sebelum lanjut ke konfirmasi tiket.",
  },
  {
    no: "03",
    judul: "Tiket Tersimpan Rapi",
    isi: "Seluruh riwayat pemesanan masuk ke akunmu biar gampang dicek kapan aja.",
  },
];

const stack = [
  { nama: "Next.js", ket: "App Router & Server Components" },
  { nama: "Prisma ORM", ket: "Skema & query database" },
  { nama: "Better Auth", ket: "Autentikasi & akses role" },
  { nama: "Tailwind CSS", ket: "Styling gelap editorial" },
  { nama: "TMDB API", ket: "Poster, backdrop, rating, sinopsis" },
];

export default async function TentangPage() {
  const [filmsData, totalStudio, totalGenre, poolTMDB] = await Promise.all([
    prisma.film.findMany({
      select: {
        _count: { select: { jadwal: true } },
      },
    }),
    prisma.studio.count(),
    prisma.genre.count(),
    ambilNowPlayingTMDB(),
  ]);

  const totalFilm = filmsData.length;
  const totalJadwal = filmsData.reduce((acc, f) => acc + f._count.jadwal, 0);
  const backdropKolase = poolTMDB
    .filter((m) => m.backdrop_path)
    .slice(0, 3);

  const statistik = [
    { nilai: String(totalFilm).padStart(2, "0"), label: "Film Terdaftar" },
    { nilai: String(totalStudio).padStart(2, "0"), label: "Studio Aktif" },
    { nilai: String(totalGenre).padStart(2, "0"), label: "Pilihan Genre" },
    { nilai: String(totalJadwal).padStart(2, "0"), label: "Sesi Jadwal" },
  ];

  return (
    <main className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-clip">
      {/* Intro + Kolase Backdrop Pudar + Statistik */}
      <section className="relative">
        {backdropKolase.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 grid h-[380px] grid-cols-1 overflow-hidden opacity-25 [mask-image:linear-gradient(to_bottom,black_35%,transparent_100%)] sm:h-[460px] sm:grid-cols-3 lg:h-[540px]"
          >
            {backdropKolase.map((film) => (
              <div key={film.id} className="h-full w-full overflow-hidden">
                <img
                  src={`https://image.tmdb.org/t/p/w780${film.backdrop_path}`}
                  alt=""
                  className="h-full w-full object-cover grayscale"
                />
              </div>
            ))}
          </div>
        )}

        <span
          aria-hidden="true"
          className="font-heading pointer-events-none absolute right-4 top-8 select-none text-[5rem] font-black uppercase leading-none tracking-tighter text-white/[0.025] sm:right-8 sm:top-12 sm:text-[10rem] lg:right-12 lg:top-16 lg:text-[16rem]"
        >
          2026
        </span>

        <div className="relative mx-auto max-w-[1400px] px-4 pb-12 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-12 lg:pb-24 lg:pt-28">
          <div className="grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent sm:text-xs">
                <span className="inline-block size-1.5 bg-primary" />
                Tentang TixFlix
              </p>

              <h1 className="font-heading mt-4 text-4xl font-black uppercase leading-[0.92] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Tix<span className="text-accent">Flix</span>.
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:mt-6 sm:text-base lg:text-lg">
                Aplikasi web pemesanan tiket buat satu rumah bioskop independen.
                Penonton tinggal cek film yang lagi tayang, pantau jadwal sama
                sisa kursi studio secara langsung, lalu pesan tiket tanpa perlu
                antre di loket.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href="/film"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 bg-primary px-7 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground transition hover:bg-primary/90 sm:h-12 sm:w-auto"
                >
                  Lihat Katalog Film
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/populer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 bg-white/[0.06] px-7 text-xs font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur-sm transition hover:bg-white/[0.12] hover:text-accent sm:h-12 sm:w-auto"
                >
                  Film Populer TMDB
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {statistik.map((item) => (
                <div
                  key={item.label}
                  className="bg-white/[0.03] p-4 backdrop-blur-sm sm:p-6"
                >
                  <p className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                    {item.nilai}
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground sm:text-[11px]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cara Pesan Tiket */}
      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="mb-8 flex flex-col gap-1.5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-heading text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            Cara Pesan Tiket
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground sm:text-xs">
            03 LANGKAH SINGKAT
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-10 lg:gap-12">
          {alur.map((step) => (
            <div key={step.no}>
              <span className="font-mono text-xs font-semibold tracking-[0.2em] text-accent">
                {step.no}
              </span>
              <h3 className="font-heading mt-3 text-lg font-bold tracking-tight text-foreground sm:text-xl">
                {step.judul}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {step.isi}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tim Pengembang */}
      <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="mb-8 flex flex-col gap-1.5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-heading text-2xl font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Tim Pengembang
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground sm:text-xs">
            05 KONTRIBUTOR
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {tim.map((anggota, idx) => (
            <article
              key={anggota.nama}
              className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden bg-white/[0.025] p-5 transition-colors hover:bg-white/[0.055] sm:min-h-[200px] sm:p-7"
            >
              <span
                aria-hidden="true"
                className="font-heading pointer-events-none absolute -bottom-4 right-4 select-none text-7xl font-black leading-none text-white/[0.03] transition-colors group-hover:text-primary/[0.12] sm:text-8xl"
              >
                {String(idx + 1).padStart(2, "0")}
              </span>

              <span className="relative font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                {anggota.divisi}
              </span>

              <div className="relative mt-8 sm:mt-10">
                <h3 className="font-heading text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-2xl">
                  {anggota.nama}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {anggota.peran}
                </p>
              </div>
            </article>
          ))}

          <Link
            href="/film"
            className="group flex min-h-[168px] flex-col justify-between bg-primary/10 p-5 transition-colors hover:bg-primary/18 sm:min-h-[200px] sm:p-7"
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              <span>SCREENING ROOM</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </div>

            <div className="mt-8 sm:mt-10">
              <p className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Lanjut Nonton
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300/80">
                Lihat semua jadwal tayang dan pilih kursi favoritmu di katalog
                film.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Stack Teknologi & Atribusi TMDB */}
      <section className="mx-auto max-w-[1400px] px-4 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:px-12">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              Arsitektur Proyek
            </p>
            <h2 className="font-heading mt-2 text-2xl font-black tracking-tight text-foreground">
              Teknologi yang Dipakai
            </h2>

            <div className="mt-6 space-y-2.5">
              {stack.map((item) => (
                <div
                  key={item.nama}
                  className="flex flex-col gap-1 bg-white/[0.02] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                    {item.nama}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.ket}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between bg-white/[0.03] p-5 sm:p-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                Sumber Data Eksternal
              </p>
              <h2 className="font-heading mt-2 text-2xl font-black tracking-tight text-foreground">
                Atribusi Data TMDB
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Poster, gambar latar layar lebar, rating, serta sinopsis
                pelengkap ditarik otomatis dari The Movie Database supaya
                katalog selalu rapi tanpa input gambar manual.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <img
                src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
                alt="Logo TMDB"
                className="h-4"
              />
              <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                This product uses the TMDB API but is not endorsed or certified
                by TMDB.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}