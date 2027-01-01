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
import GenreForm from "./form";
import FormUbah from "./ubah";
import TombolHapus from "./hapus";

export const metadata = {
  title: "Genre | TixFlix",
  description: "Kelola genre film",
};

const PER_HALAMAN = 5;

export default async function Page({ searchParams }) {
  await requireAdmin();
  const { cari = "", page = "1" } = await searchParams;
  const keyword = String(cari).trim();
  const halaman = Math.max(1, Math.floor(Number(page)) || 1);
  const where = keyword
    ? { nama: { contains: keyword, mode: "insensitive" } }
    : undefined;

  const [genres, total] = await Promise.all([
    prisma.genre.findMany({
      where,
      include: { _count: { select: { films: true } } },
      orderBy: { nama: "asc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
    }),
    prisma.genre.count({ where }),
  ]);
  const totalHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const link = (n) => ({
    pathname: "/dashboard/genre",
    query: keyword ? { cari: keyword, page: n } : { page: n },
  });

  return (
    <main className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-black">Kelola Genre</h1>
      <div className="border bg-card p-4">
        <GenreForm />
      </div>

      <form className="flex gap-2">
        <Input
          name="cari"
          defaultValue={keyword}
          aria-label="Cari genre"
          placeholder="Cari genre..."
          className="max-w-xs"
        />
        <Button>Cari</Button>
      </form>

      <div className="border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Jumlah Film</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {genres.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-semibold">{g.nama}</TableCell>
                <TableCell>{g._count.films} film</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-start justify-end gap-2">
                    <FormUbah genre={g} />
                    <TombolHapus id={g.id} nama={g.nama} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {genres.length === 0 && (
          <p className="p-4 text-muted-foreground">Genre tidak ditemukan.</p>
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