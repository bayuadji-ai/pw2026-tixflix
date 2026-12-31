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
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {films.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="align-top font-semibold">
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
                <TableCell className="align-top">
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
                <TableCell className="align-top">
                  {f.durasiMenit} mnt
                </TableCell>
                <TableCell className="align-top">
                  {f._count.jadwal} jadwal
                </TableCell>
                <TableCell className="align-top">
                  <div className="flex items-start gap-3">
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
      </div>

      <div className="flex items-center gap-4 text-sm">
        {halaman > 1 && (
          <Link href={link(halaman - 1)} className="underline">
            Sebelumnya
          </Link>
        )}
        <span>
          Halaman {halaman} dari {totalHalaman}
        </span>
        {halaman < totalHalaman && (
          <Link href={link(halaman + 1)} className="underline">
            Berikutnya
          </Link>
        )}
      </div>
    </main>
  );
}