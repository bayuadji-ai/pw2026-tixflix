import Link from "next/link";

export default function FilmNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-heading text-7xl font-black tracking-tight text-accent">
        404
      </p>
      <h1 className="font-heading mt-3 text-2xl font-bold text-foreground sm:text-3xl">
        Film tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Film yang kamu cari mungkin udah dihapus atau ID di alamat URL nggak
        valid.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/film"
          className="inline-flex h-11 items-center justify-center bg-primary px-6 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground transition hover:bg-primary/90"
        >
          Lihat Katalog Film
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center bg-white/[0.06] px-6 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition hover:bg-white/[0.12] hover:text-accent"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}