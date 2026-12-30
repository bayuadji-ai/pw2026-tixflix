"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

function baca(formData) {
  const data = {
    nama: String(formData.get("nama") || "").trim(),
    jumlahBaris: Number(formData.get("jumlahBaris")),
    kursiPerBaris: Number(formData.get("kursiPerBaris")),
  };
  const valid = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  if (!data.nama) return { error: "Nama wajib diisi" };
  if (!valid(data.jumlahBaris, 10)) return { error: "Jumlah baris harus 1-10" };
  if (!valid(data.kursiPerBaris, 12))
    return { error: "Kursi per baris harus 1-12" };
  return { data };
}

async function simpan(query) {
  try {
    await query();
  } catch (e) {
    if (e.code === "P2002") return "Studio sudah ada";
    throw e;
  }
  revalidatePath("/dashboard/studio");
  return "";
}

export async function tambahStudio(_prev, formData) {
  await requireAdmin();
  const { data, error } = baca(formData);
  if (error) return error;
  return simpan(() => prisma.studio.create({ data }));
}

export async function ubahStudio(_prev, formData) {
  await requireAdmin();
  const { data, error } = baca(formData);
  if (error) return error;
  const id = Number(formData.get("id"));
  const lama = await prisma.studio.findUnique({ where: { id } });
  if (!lama) return "Studio tidak ditemukan";
  const ukuranBerubah =
    lama.jumlahBaris !== data.jumlahBaris ||
    lama.kursiPerBaris !== data.kursiPerBaris;
  if (
    ukuranBerubah &&
    (await prisma.tiket.count({ where: { jadwal: { studioId: id } } }))
  ) {
    return "Ukuran tidak bisa diubah, sudah ada tiket terjual";
  }
  return simpan(() => prisma.studio.update({ where: { id }, data }));
}

export async function hapusStudio(_prev, formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (await prisma.jadwal.count({ where: { studioId: id } })) {
    return "Studio masih punya jadwal";
  }
  await prisma.studio.deleteMany({ where: { id } });
  revalidatePath("/dashboard/studio");
  return "";
}
