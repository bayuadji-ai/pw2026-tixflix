"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

function urlValid(url) {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function baca(formData) {
  const judul = String(formData.get("judul") || "").trim();
  const sinopsis = String(formData.get("sinopsis") || "").trim();
  const durasiMenit = Number(formData.get("durasiMenit"));
  const posterUrl = String(formData.get("posterUrl") || "").trim();
  const genreIds = [
    ...new Set(
      formData
        .getAll("genreIds")
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0),
    ),
  ];

  if (!judul) return { error: "Judul film wajib diisi" };
  if (judul.length > 150) return { error: "Judul maksimal 150 karakter" };
  if (!sinopsis) return { error: "Sinopsis wajib diisi" };
  if (!Number.isInteger(durasiMenit) || durasiMenit < 1 || durasiMenit > 600) {
    return { error: "Durasi harus bilangan bulat antara 1-600 menit" };
  }
  if (!posterUrl || !urlValid(posterUrl)) {
    return { error: "URL poster harus diawali http://, https://, atau /" };
  }
  if (genreIds.length === 0) return { error: "Pilih minimal 1 genre" };

  return {
    data: { judul, sinopsis, durasiMenit, posterUrl },
    genreIds,
  };
}

function segarkan() {
  revalidatePath("/dashboard/film");
  revalidatePath("/dashboard/genre");
  revalidatePath("/");
  revalidatePath("/populer");
}

async function cekGenreValid(genreIds) {
  const jumlah = await prisma.genre.count({
    where: { id: { in: genreIds } },
  });
  return jumlah === genreIds.length;
}

export async function tambahFilm(_prev, formData) {
  await requireAdmin();
  const { data, genreIds, error } = baca(formData);
  if (error) return error;
  if (!(await cekGenreValid(genreIds))) {
    return "Ada genre yang tidak ditemukan";
  }

  await prisma.film.create({
    data: {
      ...data,
      genres: { connect: genreIds.map((id) => ({ id })) },
    },
  });
  segarkan();
  return "";
}

export async function ubahFilm(_prev, formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return "ID film tidak valid";

  const { data, genreIds, error } = baca(formData);
  if (error) return error;

  const lama = await prisma.film.findUnique({ where: { id } });
  if (!lama) return "Film tidak ditemukan";
  if (!(await cekGenreValid(genreIds))) {
    return "Ada genre yang tidak ditemukan";
  }

  await prisma.film.update({
    where: { id },
    data: {
      ...data,
      genres: { set: genreIds.map((genreId) => ({ id: genreId })) },
    },
  });
  segarkan();
  return "";
}

export async function hapusFilm(_prev, formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) return "ID film tidak valid";

  const jumlahJadwal = await prisma.jadwal.count({ where: { filmId: id } });
  if (jumlahJadwal > 0) {
    return `Film masih punya ${jumlahJadwal} jadwal tayang`;
  }

  try {
    await prisma.film.deleteMany({ where: { id } });
  } catch (e) {
    if (e.code === "P2003") return "Film masih terkait dengan jadwal tayang";
    throw e;
  }
  segarkan();
  return "";
}