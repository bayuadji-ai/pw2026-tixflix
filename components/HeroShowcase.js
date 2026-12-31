"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroShowcase({ films }) {
  const [aktif, setAktif] = useState(0);
  const infoRef = useRef(null);
  const arahRef = useRef(1);
  const animRef = useRef(null);
  const prevAktifRef = useRef(0);

  useEffect(() => {
    if (prevAktifRef.current === aktif) return;
    prevAktifRef.current = aktif;

    const el = infoRef.current;
    if (!el) return;

    animRef.current?.cancel();
    animRef.current = el.animate(
      [
        { opacity: 0, transform: `translateX(${arahRef.current * 24}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      {
        duration: 500,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    );

    return () => animRef.current?.cancel();
  }, [aktif]);

  if (!films || films.length === 0) {
    return (
      <section className="relative left-1/2 w-screen -translate-x-1/2 border-b border-border bg-background">
        <div className="mx-auto max-w-[1400px] px-6 py-28 sm:px-10 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            TixFlix Cinema
          </p>
          <h1 className="font-heading mt-4 text-4xl font-black uppercase tracking-tight text-foreground sm:text-6xl">
            Belum Ada Film Tayang
          </h1>
          <p className="mt-4 max-w-lg text-sm text-muted-foreground">
            Koleksi film dan jadwal tayang terbaru akan tampil di sini segera
            setelah tersedia.
          </p>
        </div>
      </section>
    );
  }

  const total = films.length;
  const film = films[aktif] || films[0];

  function sebelumnya() {
    arahRef.current = -1;
    setAktif((prev) => (prev - 1 + total) % total);
  }

  function selanjutnya() {
    arahRef.current = 1;
    setAktif((prev) => (prev + 1) % total);
  }

  function pilihSlide(idx) {
    if (idx === aktif) return;
    arahRef.current = idx > aktif ? 1 : -1;
    setAktif(idx);
  }

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden border-b border-border bg-background">
      {/* Semua gambar ditumpuk biar crossfade mulus & langsung ke-preload */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {films.map((item, idx) => {
          const gambar = item.backdropUrl || item.posterUrl;
          if (!gambar) return null;
          const isAktif = idx === aktif;
          const pakaiBackdropLebar = Boolean(item.backdropUrl);

          return (
            <img
              key={item.id}
              src={gambar}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-700 ease-out ${
                isAktif
                  ? pakaiBackdropLebar
                    ? "scale-100 opacity-90"
                    : "scale-105 opacity-40 blur-md"
                  : pakaiBackdropLebar
                    ? "scale-105 opacity-0"
                    : "scale-110 opacity-0 blur-md"
              }`}
            />
          );
        })}

        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/55 to-transparent lg:via-background/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background/55 to-transparent" />
      </div>

      {/* Tombol geser kiri & kanan */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={sebelumnya}
            aria-label="Film sebelumnya"
            className="absolute left-3 top-[26%] z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-black/35 text-foreground backdrop-blur-sm transition hover:border-primary hover:bg-primary/20 hover:text-accent sm:left-5 sm:top-[30%] sm:size-11 lg:top-[34%] 2xl:left-7 2xl:top-1/2"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            onClick={selanjutnya}
            aria-label="Film berikutnya"
            className="absolute right-3 top-[26%] z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/20 bg-black/35 text-foreground backdrop-blur-sm transition hover:border-primary hover:bg-primary/20 hover:text-accent sm:right-5 sm:top-[30%] sm:size-11 lg:top-[34%] 2xl:right-7 2xl:top-1/2"
          >
            <ChevronRight className="size-5" />
          </button>
        </>
      )}

      {/* Konten penuh satu viewport */}
      <div className="relative z-10 mx-auto flex min-h-[620px] max-w-[1400px] flex-col justify-end px-6 pb-12 pt-16 sm:px-10 lg:min-h-[calc(100svh-4rem)] lg:px-12 lg:pb-16 lg:pt-20">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Kiri bawah: Tipografi editorial */}
          <div ref={infoRef} className="max-w-3xl">
            <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-accent">
              <span className="inline-block size-2 bg-primary" />
              <span>
                Sedang Tayang
                {film.studioTerdekat ? ` · ${film.studioTerdekat}` : ""}
              </span>
            </div>

            <h1 className="font-heading mt-4 text-5xl font-black uppercase leading-[0.9] tracking-tight text-foreground drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-7xl lg:text-[5.5rem]">
              {film.judul}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs uppercase tracking-widest text-zinc-300">
              <span>{film.durasiMenit} MNT</span>
              <span aria-hidden="true" className="text-white/25">
                |
              </span>
              <span>
                {film.genres.length > 0 ? film.genres.join(", ") : "UMUM"}
              </span>
              {film.jamTerdekat && (
                <>
                  <span aria-hidden="true" className="text-white/25">
                    |
                  </span>
                  <span className="font-semibold text-foreground">
                    MULAI {film.jamTerdekat} WIB
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-200/90 sm:text-base">
              {film.sinopsis}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href={`/film/${film.id}`}
                className="inline-flex h-12 items-center justify-center bg-primary px-8 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground transition hover:bg-primary/90"
              >
                Pilih Jadwal &amp; Kursi
              </Link>

              <Link
                href={`/film/${film.id}`}
                className="group inline-flex h-12 items-center gap-2 border border-white/20 bg-black/30 px-6 text-xs font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur-sm transition hover:border-accent hover:text-accent"
              >
                Lihat Detail
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Kanan bawah: Film Reel Switcher */}
          {total > 1 && (
            <div className="w-full shrink-0 lg:w-auto">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 lg:text-right">
                Ganti Sorotan Film
              </p>
              <div
                role="tablist"
                aria-label="Pilih film unggulan"
                className="grid grid-cols-3 gap-3 lg:flex lg:justify-end"
              >
                {films.map((item, idx) => {
                  const isActive = idx === aktif;
                  const thumb =
                    item.thumbUrl || item.backdropUrl || item.posterUrl;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => pilihSlide(idx)}
                      className="group flex cursor-pointer flex-col text-left lg:w-36"
                    >
                      <div
                        className={`relative aspect-[16/9] w-full overflow-hidden border bg-muted transition ${
                          isActive
                            ? "border-primary opacity-100"
                            : "border-white/20 opacity-55 hover:opacity-90"
                        }`}
                      >
                        {thumb && (
                          <img
                            src={thumb}
                            alt={item.judul}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>

                      <div className="mt-2 flex items-center font-mono text-[11px]">
                        <span
                          className={
                            isActive
                              ? "font-bold text-foreground"
                              : "text-zinc-400"
                          }
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`ml-2 h-[2px] flex-1 transition-colors ${
                            isActive
                              ? "bg-primary"
                              : "bg-white/20 group-hover:bg-white/45"
                          }`}
                        />
                      </div>

                      <span
                        className={`mt-1 line-clamp-1 text-[11px] font-medium transition-colors ${
                          isActive
                            ? "text-foreground"
                            : "text-zinc-400 group-hover:text-zinc-200"
                        }`}
                      >
                        {item.judul}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}