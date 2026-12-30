"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function tambahStudio(_prev, formData) {
  await requireAdmin();
  const nama = String(formData.get("nama") || "").trim();
  const jumlahBaris = Number(formData.get("jumlahBaris"));
  const kursiPerBaris = Number(formData.get("kursiPerBaris"));
  const valid = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;

  if (!nama) return "Nama wajib diisi";
  if (!valid(jumlahBaris, 10)) return "Jumlah baris harus 1-10";
  if (!valid(kursiPerBaris, 12)) return "Kursi per baris harus 1-12";

  try {
    await prisma.studio.create({ data: { nama, jumlahBaris, kursiPerBaris } });
  } catch (e) {
    if (e.code === "P2002") return "Studio sudah ada";
    throw e;
  }
  revalidatePath("/dashboard/studio");
  return "";
}
