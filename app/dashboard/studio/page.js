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
import StudioForm from "./form";
import FormUbah from "./ubah";
import TombolHapus from "./hapus";

export const metadata = {
  title: "Studio | TixFlix",
  description: "Kelola studio",
};

const PER_HALAMAN = 5;

export default async function Page({ searchParams }) {
  await requireAdmin();
  const { cari = "", page = "1" } = await searchParams;
  const halaman = Math.max(1, Math.floor(Number(page)) || 1);
  const where = { nama: { contains: String(cari), mode: "insensitive" } };

  const [studios, total] = await Promise.all([
    prisma.studio.findMany({
      where,
      orderBy: { nama: "asc" },
      skip: (halaman - 1) * PER_HALAMAN,
      take: PER_HALAMAN,
    }),
    prisma.studio.count({ where }),
  ]);
  const totalHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const link = (n) => ({
    pathname: "/dashboard/studio",
    query: { cari, page: n },
  });

  return (
    <main className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-black">Kelola Studio</h1>
      <div className="border bg-card p-4">
        <StudioForm />
      </div>

      <form className="flex gap-2">
        <Input
          name="cari"
          defaultValue={cari}
          aria-label="Cari studio"
          placeholder="Cari studio..."
          className="max-w-xs"
        />
        <Button>Cari</Button>
      </form>

      <div className="border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Ukuran</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studios.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-semibold">{s.nama}</TableCell>
                <TableCell>
                  {s.jumlahBaris} × {s.kursiPerBaris} kursi
                </TableCell>
                <TableCell className="flex items-start gap-3">
                  <FormUbah studio={s} />
                  <TombolHapus id={s.id} nama={s.nama} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {studios.length === 0 && (
          <p className="p-4 text-muted-foreground">Studio tidak ditemukan.</p>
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
