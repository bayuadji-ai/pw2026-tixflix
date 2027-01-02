import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/session';
import { formatJamWIB, formatRupiah, formatTanggalWIB } from '@/lib/booking';
import ETicketButton from './eticket-button';

export const dynamic = 'force-dynamic';

export default async function RiwayatPage({ searchParams }) {
  const session = await requireUser('/riwayat');
  const resolvedParams = await searchParams;
  const kodeBaru = resolvedParams?.kode;

  const pesananList = await prisma.pemesanan.findMany({
    where: { userId: session.user.id },
    orderBy: { dibuatPada: 'desc' },
    include: {
      jadwal: {
        include: {
          film: true,
          studio: true,
        },
      },
      tiket: {
        orderBy: { nomorKursi: 'asc' },
      },
    },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#fb7185]">Akun Saya</p>
          <h1 className="text-3xl font-bold text-white">Riwayat Pemesanan</h1>
          <p className="text-sm text-white/65">Menampilkan pesanan milik {session.user.name || session.user.email}.</p>
        </div>

        <Link
          href="/"
          className="rounded bg-[#e11d48] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#be123c]"
        >
          Cari Jadwal Film
        </Link>
      </div>

      {kodeBaru && (
        <div className="rounded border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">
          Pesanan berhasil dibuat dengan kode <span className="font-mono font-bold">{kodeBaru}</span>.
        </div>
      )}

      {pesananList.length === 0 ? (
        <div className="rounded border border-white/15 bg-white/[0.03] p-8 text-center space-y-3">
          <p className="text-base font-medium text-white">Belum ada riwayat pemesanan.</p>
          <p className="text-sm text-white/60">Pilih film dan jadwal tayang di beranda untuk memesan kursi pertamamu.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pesananList.map((item) => {
            const kursi = item.tiket.map((t) => t.nomorKursi).join(', ');
            return (
              <article
                key={item.id}
                className="rounded border border-white/15 bg-white/[0.03] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="font-mono text-sm font-bold text-[#fb7185]">{item.kode}</span>
                  <span className="text-xs text-white/60">
                    Dipesan {formatTanggalWIB(item.dibuatPada)} · {formatJamWIB(item.dibuatPada)}
                  </span>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-white/50">Film</p>
                    <p className="font-semibold text-white">{item.jadwal.film.judul}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Jadwal & Studio</p>
                    <p className="text-white">
                      {item.jadwal.studio.nama} · {formatTanggalWIB(item.jadwal.mulai)} {formatJamWIB(item.jadwal.mulai)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/50">Kursi ({item.tiket.length})</p>
                    <p className="font-mono text-white">{kursi || '-'}</p>
                  </div>
                  <div className="lg:text-right">
                    <p className="text-xs text-white/50">Total Bayar</p>
                    <p className="text-base font-bold text-white">{formatRupiah(item.totalHarga)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <span className="text-xs text-white/50">Tunjukkan QR code ini saat masuk studio</span>
                  <ETicketButton
                    kode={item.kode}
                    film={item.jadwal.film.judul}
                    studio={item.jadwal.studio.nama}
                    jadwal={`${formatTanggalWIB(item.jadwal.mulai)} ${formatJamWIB(item.jadwal.mulai)}`}
                    kursi={kursi || '-'}
                    total={formatRupiah(item.totalHarga)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
