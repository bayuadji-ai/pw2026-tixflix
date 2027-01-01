import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import FilmForm from "./form";
import FormUbah from "./ubah";
import TombolHapus from "./hapus";

export const metadata = {
  title: "Film | TixFlix",
  description: "Kelola data film",
};

const PER_HALAMAN = 5;

export default async function Page({ searchParams }) {
  await requireAdmin();
  const { cari = "", page = "1" } = await searchParams;
  const keyword = String(cari).trim();
  const halaman = Math.max(1, Math.floor(Number(page)) || 1);
  const where = keyword
    ? { judul: { contains: keyword, mode: "insensitive" } }
    : undefined;

  const [films, total, genres] = await Promise.all([
    prisma.film.findMany({
      where,
      include: {
        genres: { orderBy: { nama: "asc" } },
        _count: { select: { jadwal: true } },
      },
      orderBy: { id: "desc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
    }),
    prisma.film.count({ where }),
    prisma.genre.findMany({ orderBy: { nama: "asc" } }),
  ]);
  const totalHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const daftarHalaman = Array.from({ length: totalHalaman }, (_, i) => i + 1);
  const link = (n) => ({
    pathname: "/dashboard/film",
    query: keyword ? { cari: keyword, page: n } : { page: n },
  });

  return (
    <main className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-black">Kelola Film</h1>
      <div className="border bg-card p-4">
        <FilmForm genres={genres} />
      </div>

      <form className="flex gap-2">
        <Input
          name="cari"
          defaultValue={keyword}
          aria-label="Cari film"
          placeholder="Cari judul film..."
          className="max-w-xs"
        />
        <Button>Cari</Button>
      </form>

      <div className="border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Genre</TableHead>
              <TableHead>Durasi</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {films.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-semibold">
                  <div className="flex items-center gap-3">
                    <img
                      src={f.posterUrl}
                      alt={f.judul}
                      loading="lazy"
                      className="h-14 w-10 shrink-0 border object-cover"
                    />
                    <span>{f.judul}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {f.genres.map((g) => (
                      <span
                        key={g.id}
                        className="border px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {g.nama}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{f.durasiMenit} mnt</TableCell>
                <TableCell>{f._count.jadwal} jadwal</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-start justify-end gap-2">
                    <FormUbah film={f} genres={genres} />
                    <TombolHapus id={f.id} judul={f.judul} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {films.length === 0 && (
          <p className="p-4 text-muted-foreground">Film tidak ditemukan.</p>
        )}

        {total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Halaman {halaman} dari {totalHalaman}
            </p>
            <div className="flex items-center gap-1.5">
              {halaman > 1 ? (
                <Link
                  href={link(halaman - 1)}
                  className="inline-flex h-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-foreground transition hover:bg-white/10"
                >
                  Sebelumnya
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex h-8 cursor-not-allowed items-center justify-center rounded-md border border-white/10 bg-white/[0.02] px-3 text-xs font-medium text-muted-foreground/50"
                >
                  Sebelumnya
                </span>
              )}

              {daftarHalaman.map((n) =>
                n === halaman ? (
                  <span
                    key={n}
                    aria-current="page"
                    className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-primary bg-primary px-2 text-xs font-semibold text-primary-foreground"
                  >
                    {n}
                  </span>
                ) : (
                  <Link
                    key={n}
                    href={link(n)}
                    className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] px-2 text-xs font-medium text-foreground transition hover:bg-white/10"
                  >
                    {n}
                  </Link>
                )
              )}

              {halaman < totalHalaman ? (
                <Link
                  href={link(halaman + 1)}
                  className="inline-flex h-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-foreground transition hover:bg-white/10"
                >
                  Berikutnya
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex h-8 cursor-not-allowed items-center justify-center rounded-md border border-white/10 bg-white/[0.02] px-3 text-xs font-medium text-muted-foreground/50"
                >
                  Berikutnya
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}