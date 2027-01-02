'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { buildSeatRows, generateBookingCode, validateSelectedSeats } from '@/lib/booking';

export async function pesanTiket(jadwalIdRaw, seatsRaw) {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      error: 'Silakan login terlebih dahulu untuk memesan tiket.',
      redirectTo: `/login?callbackUrl=${encodeURIComponent(`/pesan/${jadwalIdRaw}`)}`,
    };
  }

  const jadwalId = Number(jadwalIdRaw);
  if (!Number.isInteger(jadwalId) || jadwalId <= 0) {
    return { ok: false, error: 'Jadwal tidak valid.' };
  }

  const jadwal = await prisma.jadwal.findUnique({
    where: { id: jadwalId },
    include: {
      studio: true,
      film: true,
    },
  });

  if (!jadwal) {
    return { ok: false, error: 'Jadwal tidak ditemukan.' };
  }

  if (new Date(jadwal.mulai) <= new Date()) {
    return { ok: false, error: 'Jadwal sudah dimulai dan tidak bisa dipesan.' };
  }

  const availableSeats = new Set(buildSeatRows(jadwal.studio.jumlahBaris, jadwal.studio.kursiPerBaris).flatMap((row) => row.seats));

  const validation = validateSelectedSeats(seatsRaw, availableSeats);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const selectedSeats = validation.seats;
  const hargaPerTiket = jadwal.harga;
  const totalHarga = hargaPerTiket * selectedSeats.length;

  try {
    const pemesanan = await prisma.$transaction(async (tx) => {
      const created = await tx.pemesanan.create({
        data: {
          kode: generateBookingCode(),
          userId: session.user.id,
          jadwalId: jadwal.id,
          totalHarga,
          tiket: {
            create: selectedSeats.map((nomorKursi) => ({
              jadwalId: jadwal.id,
              nomorKursi,
              harga: hargaPerTiket,
            })),
          },
        },
        select: {
          id: true,
          kode: true,
        },
      });

      return created;
    });

    revalidatePath(`/pesan/${jadwalId}`);
    revalidatePath('/riwayat');

    return {
      ok: true,
      pemesananId: pemesanan.id,
      kode: pemesanan.kode,
    };
  } catch (error) {
    if (error?.code === 'P2002') {
      return {
        ok: false,
        error: 'Salah satu kursi sudah terisi. Silakan pilih kursi lain.',
      };
    }

    console.error('Gagal membuat pemesanan:', error);
    return {
      ok: false,
      error: 'Terjadi kesalahan saat menyimpan pemesanan. Coba lagi.',
    };
  }
}

export async function pesanDanArahkanKeRiwayat(jadwalIdRaw, seatsRaw) {
  const result = await pesanTiket(jadwalIdRaw, seatsRaw);
  if (result.ok) {
    redirect(`/riwayat?kode=${encodeURIComponent(result.kode)}`);
  }
  return result;
}
