import Link from "next/link";

export default function FilmNotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <p className="text-6xl font-bold tracking-tight text-red-600 dark:text-red-500">
        404
      </p>
      <h1 className="mt-3 text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-100">
        Film tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
        Film yang kamu cari mungkin sudah dihapus atau ID pada alamat URL tidak
        valid.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/film"
          className="inline-flex h-10 items-center justify-center bg-zinc-900 px-5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Lihat Katalog Film
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}