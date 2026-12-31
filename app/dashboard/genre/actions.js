"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

function baca(formData) {
  const nama = String(formData.get("nama") || "").trim();
  if (!nama) return { error: "Nama genre wajib diisi" };
  if (nama.length > 50) return { error: "Nama genre maksimal 50 karakter" };
  return { data: { nama } };
}

async function cekDuplikat(nama, kecualiId) {
  return prisma.genre.findFirst({
    where: {
      nama: { equals: nama, mode: "insensitive" },
      ...(kecualiId ? { NOT: { id: kecualiId } } : {}),
    },
  });
}

async function simpan(query) {
  try {
    await query();
  } catch (e) {
    if (e.code === "P2002") return "Genre sudah ada";
    throw e;
  }
  revalidatePath("/dashboard/genre");
  revalidatePath("/dashboard/film");
  return "";
}

export async function tambahGenre(_prev, formData) {
  await requireAdmin();
  const { data, error } = baca(formData);
  if (error) return error;
  if (await cekDuplikat(data.nama)) return "Genre sudah ada";
  return simpan(() => prisma.genre.create({ data }));
}

export async function ubahGenre(_prev, formData) {
  await requireAdmin();
  const { data, error } = baca(formData);
  if (error) return error;
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return "ID genre tidak valid";
  const lama = await prisma.genre.findUnique({ where: { id } });
  if (!lama) return "Genre tidak ditemukan";
  if (await cekDuplikat(data.nama, id)) return "Genre sudah ada";
  return simpan(() => prisma.genre.update({ where: { id }, data }));
}

export async function hapusGenre(_prev, formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return "ID genre tidak valid";
  const jumlahFilm = await prisma.film.count({
    where: { genres: { some: { id } } },
  });
  if (jumlahFilm > 0) {
    return `Genre masih dipakai oleh ${jumlahFilm} film`;
  }
  await prisma.genre.deleteMany({ where: { id } });
  revalidatePath("/dashboard/genre");
  revalidatePath("/dashboard/film");
  return "";
}