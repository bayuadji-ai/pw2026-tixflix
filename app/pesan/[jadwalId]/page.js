import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  buildSeatRows,
  formatJamWIB,
  formatRupiah,
  formatTanggalWIB,
} from "@/lib/booking";
import SeatPicker from "./seat-picker";

export const dynamic = "force-dynamic";

export default async function PesanJadwalPage({ params }) {
  const { jadwalId: jadwalIdRaw } = await params;
  const jadwalId = Number(jadwalIdRaw);
  if (!Number.isInteger(jadwalId) || jadwalId <= 0) {
    notFound();
  }

  const [jadwal, session] = await Promise.all([
    prisma.jadwal.findUnique({
      where: { id: jadwalId },
      include: {
        film: true,
        studio: true,
        tiket: {
          select: { nomorKursi: true },
        },
      },
    }),
    getSession(),
  ]);

  if (!jadwal) {
    notFound();
  }

  const rows = buildSeatRows(jadwal.studio.jumlahBaris, jadwal.studio.kursiPerBaris);
  const bookedSeats = jadwal.tiket.map((t) => t.nomorKursi);
  const totalSeats = jadwal.studio.jumlahBaris * jadwal.studio.kursiPerBaris;
  const remainingSeats = Math.max(0, totalSeats - bookedSeats.length);
  const isExpired = new Date(jadwal.mulai) <= new Date();

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-[#fb7185]">
            Pilih Kursi & Pemesanan
          </p>
          <h1 className="text-3xl font-bold text-white">{jadwal.film.judul}</h1>
          <p className="text-sm text-white/70">
            {jadwal.studio.nama} · {formatTanggalWIB(jadwal.mulai)} ·{" "}
            {formatJamWIB(jadwal.mulai)} · Harga {formatRupiah(jadwal.harga)} / kursi
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="rounded border border-white/15 bg-white/5 px-3 py-2 text-white/80">
            Sisa {remainingSeats} / {totalSeats} kursi
          </span>
          <Link
            href="/riwayat"
            className="rounded border border-white/25 px-3 py-2 font-medium text-white hover:bg-white/10"
          >
            Riwayat Saya
          </Link>
        </div>
      </div>

      {!session && (
        <div className="rounded border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Kamu bisa melihat denah kursi dulu, tapi perlu{" "}
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/pesan/${jadwal.id}`)}`}
            className="underline font-semibold"
          >
            login
          </Link>{" "}
          untuk mengonfirmasi pesanan.
        </div>
      )}

      <SeatPicker
        jadwalId={jadwal.id}
        harga={jadwal.harga}
        rows={rows}
        bookedSeats={bookedSeats}
        isLoggedIn={Boolean(session)}
        isExpired={isExpired}
      />
    </main>
  );
}