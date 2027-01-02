'use client';

import Link from 'next/link';

export default function ErrorRiwayat({ error, reset }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <div className="space-y-4 rounded border border-red-500/40 bg-red-500/10 p-8">
        <h1 className="text-2xl font-bold text-white">Gagal memuat riwayat pemesanan</h1>
        <p className="text-sm text-white/75">{error?.message || 'Terjadi kesalahan saat mengambil riwayat dari server.'}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded bg-[#e11d48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#be123c]"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="rounded border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
