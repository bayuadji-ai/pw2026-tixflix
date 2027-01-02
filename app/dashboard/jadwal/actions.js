"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function parseWibInputToUtcDate(value) {
  if (!value || typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const [, y, m, d, hh, mm] = match.map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hh, mm) - WIB_OFFSET_MS;
  const date = new Date(utcMs);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function cekBentrokJadwal({ studioId, mulaiBaru, durasiMenitBaru, excludeId = null }) {
  const selesaiBaru = new Date(mulaiBaru.getTime() + durasiMenitBaru * 60 * 1000);
  const windowStart = new Date(mulaiBaru.getTime() - 24 * 60 * 60 * 1000);
  const windowEnd = new Date(selesaiBaru.getTime() + 24 * 60 * 60 * 1000);

  const kandidat = await prisma.jadwal.findMany({
    where: {
      studioId,
      ...(excludeId ? { id: { not: excludeId } } : {}),
      mulai: { gte: windowStart, lte: windowEnd },
    },
    include: { film: { select: { judul: true, durasiMenit: true } } },
  });

  return kandidat.find((item) => {
    const mulaiAda = new Date(item.mulai);
    const selesaiAda = new Date(mulaiAda.getTime() + item.film.durasiMenit * 60 * 1000);
    return mulaiBaru < selesaiAda && selesaiBaru > mulaiAda;
  });
}

export async function createJadwal(formData) {
  await requireAdmin();

  const filmId = Number(formData.get("filmId"));
  const studioId = Number(formData.get("studioId"));
  const harga = Number(formData.get("harga"));
  const mulaiUtc = parseWibInputToUtcDate(formData.get("mulaiWib"));

  if (!filmId || !studioId || !mulaiUtc || !Number.isFinite(harga) || harga <= 0) {
    return { ok: false, message: "Data jadwal belum lengkap atau tidak valid." };
  }

  const film = await prisma.film.findUnique({
    where: { id: filmId },
    select: { durasiMenit: true },
  });
  if (!film) return { ok: false, message: "Film tidak ditemukan." };

  const bentrok = await cekBentrokJadwal({
    studioId,
    mulaiBaru: mulaiUtc,
    durasiMenitBaru: film.durasiMenit,
  });
  if (bentrok) {
    return { ok: false, message: `Bentrok dengan "${bentrok.film.judul}" di studio ini.` };
  }

  await prisma.jadwal.create({
    data: { filmId, studioId, mulai: mulaiUtc, harga },
  });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/dashboard");
  return { ok: true, message: "Jadwal berhasil ditambahkan." };
}

export async function updateJadwal(id, formData) {
  await requireAdmin();
  const jadwalId = Number(id);

  const tiketCount = await prisma.tiket.count({ where: { jadwalId } });
  if (tiketCount > 0) {
    return { ok: false, message: "Jadwal sudah memiliki tiket dan tidak bisa diubah (R05)." };
  }

  const filmId = Number(formData.get("filmId"));
  const studioId = Number(formData.get("studioId"));
  const harga = Number(formData.get("harga"));
  const mulaiUtc = parseWibInputToUtcDate(formData.get("mulaiWib"));

  if (!jadwalId || !filmId || !studioId || !mulaiUtc || !Number.isFinite(harga) || harga <= 0) {
    return { ok: false, message: "Data jadwal belum lengkap atau tidak valid." };
  }

  const film = await prisma.film.findUnique({
    where: { id: filmId },
    select: { durasiMenit: true },
  });
  if (!film) return { ok: false, message: "Film tidak ditemukan." };

  const bentrok = await cekBentrokJadwal({
    studioId,
    mulaiBaru: mulaiUtc,
    durasiMenitBaru: film.durasiMenit,
    excludeId: jadwalId,
  });
  if (bentrok) {
    return { ok: false, message: `Bentrok dengan "${bentrok.film.judul}" di studio ini.` };
  }

  await prisma.jadwal.update({
    where: { id: jadwalId },
    data: { filmId, studioId, mulai: mulaiUtc, harga },
  });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/dashboard");
  return { ok: true, message: "Jadwal berhasil diperbarui." };
}

export async function deleteJadwal(id) {
  await requireAdmin();
  const jadwalId = Number(id);

  const tiketCount = await prisma.tiket.count({ where: { jadwalId } });
  if (tiketCount > 0) {
    return { ok: false, message: "Jadwal sudah memiliki tiket dan tidak bisa dihapus (R05)." };
  }

  await prisma.jadwal.delete({ where: { id: jadwalId } });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/dashboard");
  return { ok: true, message: "Jadwal berhasil dihapus." };
}

export async function deleteExpiredUnusedJadwal() {
  await requireAdmin();

  const now = new Date();
  const nowMs = now.getTime();

  const kandidat = await prisma.jadwal.findMany({
    where: {
      mulai: { lte: now },
      tiket: { none: {} },
    },
    select: {
      id: true,
      mulai: true,
      film: { select: { durasiMenit: true } },
    },
  });

  const idsSelesai = kandidat
    .filter((item) => {
      const selesaiMs =
        new Date(item.mulai).getTime() + item.film.durasiMenit * 60 * 1000;
      return selesaiMs <= nowMs;
    })
    .map((item) => item.id);

  if (idsSelesai.length === 0) {
    return {
      ok: true,
      message: "Tidak ada jadwal selesai (0 tiket) yang bisa dihapus.",
      deletedCount: 0,
    };
  }

  const result = await prisma.jadwal.deleteMany({
    where: {
      id: { in: idsSelesai },
      tiket: { none: {} },
    },
  });

  revalidatePath("/dashboard/jadwal");
  revalidatePath("/dashboard");
  revalidatePath("/film");

  return {
    ok: true,
    message: `${result.count} jadwal selesai (0 tiket) berhasil dihapus.`,
    deletedCount: result.count,
  };
}
