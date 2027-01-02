import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { formatJamWIB, formatRupiah, formatTanggalWIB } from '@/lib/booking';

export const dynamic = 'force-dynamic';

export default async function PreviewPemesananPage({ params, searchParams }) {
  const { jadwalId: jadwalIdRaw } = await params;
  const jadwalId = Number(jadwalIdRaw);
  if (!Number.isInteger(jadwalId) || jadwalId <= 0) {
    notFound();
  }

  await requireUser(`/pesan/${jadwalId}`);

  const jadwal = await prisma.jadwal.findUnique({
    where: { id: jadwalId },
    include: { film: true, studio: true },
  });

  if (!jadwal) {
    notFound();
  }

  const resolvedQuery = await searchParams;
  const kursiRaw = typeof resolvedQuery?.kursi === 'string' ? resolvedQuery.kursi : '';
  const kode = typeof resolvedQuery?.kode === 'string' ? resolvedQuery.kode : '';
  const seats = kursiRaw
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const totalHarga = seats.length * jadwal.harga;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="border-b border-white/15 pb-4">
        <p className="text-xs uppercase tracking-widest text-[#fb7185]">Preview Pemesanan</p>
        <h1 className="text-3xl font-bold text-white">Ringkasan & Pembayaran</h1>
        {kode && <p className="mt-1 font-mono text-xs text-emerald-300">Kode pesanan: {kode}</p>}
      </div>

      <div className="space-y-4 rounded border border-white/15 bg-white/[0.03] p-6 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-white/60">Film</span>
          <span className="font-semibold text-white">{jadwal.film.judul}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-white/60">Studio & Jadwal</span>
          <span className="text-white">
            {jadwal.studio.nama} · {formatTanggalWIB(jadwal.mulai)} {formatJamWIB(jadwal.mulai)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-white/60">Kursi Dipilih</span>
          <span className="font-mono text-white">{seats.length > 0 ? seats.join(', ') : '-'}</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-white/10 pt-4 text-base">
          <span className="text-white/70">Total Tagihan</span>
          <span className="font-bold text-[#fb7185]">{formatRupiah(totalHarga)}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/pesan/${jadwal.id}`}
          className="rounded border border-white/25 px-4 py-2.5 text-sm text-white hover:bg-white/10"
        >
          Ubah Kursi
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">Menunggu modul pembayaran tim</span>
          <Link
            href={kode ? `/riwayat?kode=${encodeURIComponent(kode)}` : '/riwayat'}
            className="rounded bg-[#e11d48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#be123c]"
          >
            Lihat Riwayat
          </Link>
        </div>
      </div>
    </main>
  );
}
