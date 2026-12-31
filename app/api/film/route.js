import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function urlValid(url) {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function cekAdmin(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Silakan login terlebih dahulu" },
        { status: 401 },
      ),
    };
  }
  if (session.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Akses ditolak, khusus admin" },
        { status: 403 },
      ),
    };
  }
  return { session };
}

function bacaBody(body) {
  const judul = typeof body?.judul === "string" ? body.judul.trim() : "";
  const sinopsis =
    typeof body?.sinopsis === "string" ? body.sinopsis.trim() : "";
  const durasiMenit =
    typeof body?.durasiMenit === "number" ||
    typeof body?.durasiMenit === "string"
      ? Number(body.durasiMenit)
      : NaN;
  const posterUrl =
    typeof body?.posterUrl === "string" ? body.posterUrl.trim() : "";
  const genreIds = Array.isArray(body?.genreIds)
    ? [
        ...new Set(
          body.genreIds
            .map((g) =>
              typeof g === "number" || (typeof g === "string" && g.trim() !== "")
                ? Number(g)
                : NaN,
            )
            .filter((n) => Number.isInteger(n) && n > 0),
        ),
      ]
    : [];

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

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const cari = (searchParams.get("cari") || "").trim();
  const rawGenreId = searchParams.get("genreId");
  const where = {};

  if (cari) {
    where.judul = { contains: cari, mode: "insensitive" };
  }
  if (rawGenreId) {
    const genreId = Number(rawGenreId);
    if (!Number.isInteger(genreId) || genreId < 1) {
      return NextResponse.json(
        { error: "Parameter genreId tidak valid" },
        { status: 400 },
      );
    }
    where.genres = { some: { id: genreId } };
  }

  const films = await prisma.film.findMany({
    where,
    include: {
      genres: { orderBy: { nama: "asc" } },
      _count: { select: { jadwal: true } },
    },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ data: films });
}

export async function POST(request) {
  const { error: authError } = await cekAdmin(request);
  if (authError) return authError;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid" },
      { status: 400 },
    );
  }

  const { data, genreIds, error } = bacaBody(body);
  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  const jumlahGenre = await prisma.genre.count({
    where: { id: { in: genreIds } },
  });
  if (jumlahGenre !== genreIds.length) {
    return NextResponse.json(
      { error: "Ada genre yang tidak ditemukan" },
      { status: 400 },
    );
  }

  const film = await prisma.film.create({
    data: {
      ...data,
      genres: { connect: genreIds.map((id) => ({ id })) },
    },
    include: {
      genres: { orderBy: { nama: "asc" } },
    },
  });

  segarkan();
  return NextResponse.json({ data: film }, { status: 201 });
}