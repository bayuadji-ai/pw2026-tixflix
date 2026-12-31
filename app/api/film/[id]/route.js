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

async function bacaId(params) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return null;
  return id;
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

export async function GET(_request, { params }) {
  const id = await bacaId(params);
  if (!id) {
    return NextResponse.json({ error: "ID film tidak valid" }, { status: 400 });
  }

  const film = await prisma.film.findUnique({
    where: { id },
    include: {
      genres: { orderBy: { nama: "asc" } },
      _count: { select: { jadwal: true } },
    },
  });

  if (!film) {
    return NextResponse.json(
      { error: "Film tidak ditemukan" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: film });
}

export async function PUT(request, { params }) {
  const { error: authError } = await cekAdmin(request);
  if (authError) return authError;

  const id = await bacaId(params);
  if (!id) {
    return NextResponse.json({ error: "ID film tidak valid" }, { status: 400 });
  }

  const lama = await prisma.film.findUnique({ where: { id } });
  if (!lama) {
    return NextResponse.json(
      { error: "Film tidak ditemukan" },
      { status: 404 },
    );
  }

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

  const film = await prisma.film.update({
    where: { id },
    data: {
      ...data,
      genres: { set: genreIds.map((genreId) => ({ id: genreId })) },
    },
    include: {
      genres: { orderBy: { nama: "asc" } },
    },
  });

  segarkan();
  return NextResponse.json({ data: film });
}

export async function DELETE(request, { params }) {
  const { error: authError } = await cekAdmin(request);
  if (authError) return authError;

  const id = await bacaId(params);
  if (!id) {
    return NextResponse.json({ error: "ID film tidak valid" }, { status: 400 });
  }

  const lama = await prisma.film.findUnique({ where: { id } });
  if (!lama) {
    return NextResponse.json(
      { error: "Film tidak ditemukan" },
      { status: 404 },
    );
  }

  const jumlahJadwal = await prisma.jadwal.count({ where: { filmId: id } });
  if (jumlahJadwal > 0) {
    return NextResponse.json(
      { error: `Film masih punya ${jumlahJadwal} jadwal tayang` },
      { status: 409 },
    );
  }

  try {
    await prisma.film.delete({ where: { id } });
  } catch (e) {
    if (e.code === "P2003") {
      return NextResponse.json(
        { error: "Film masih terkait dengan jadwal tayang" },
        { status: 409 },
      );
    }
    throw e;
  }

  segarkan();
  return NextResponse.json({ message: "Film berhasil dihapus" });
}