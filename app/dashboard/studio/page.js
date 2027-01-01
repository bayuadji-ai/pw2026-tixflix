import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import StudioForm from "./form";
import FormUbah from "./ubah";
import TombolHapus from "./hapus";

export const metadata = {
  title: "Kelola Studio | TixFlix",
  description: "Kelola studio",
};

const PAGE_SIZE = 6;
const halamanBtn =
  "rounded-md border px-3 py-1.5 text-xs font-medium transition";
const btnBiasa = `${halamanBtn} border-white/10 bg-white/[0.03] hover:bg-white/[0.08]`;
const btnMati = `${halamanBtn} cursor-not-allowed border-white/10 opacity-40`;

export default async function Page({ searchParams }) {
  await requireAdmin();
  const { cari = "", page = "1" } = await searchParams;
  const where = { nama: { contains: String(cari), mode: "insensitive" } };

  const [total, semua, berjadwal] = await Promise.all([
    prisma.studio.count({ where }),
    prisma.studio.findMany({
      select: { jumlahBaris: true, kursiPerBaris: true },
    }),
    prisma.studio.count({ where: { jadwal: { some: {} } } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(
    totalPages,
    Math.max(1, Math.floor(Number(page)) || 1),
  );
  const skip = (current - 1) * PAGE_SIZE;
  const studios = await prisma.studio.findMany({
    where,
    orderBy: { nama: "asc" },
    skip,
    take: PAGE_SIZE,
  });
  const href = (n) => ({
    pathname: "/dashboard/studio",
    query: { cari, page: n },
  });

  const ringkasan = [
    ["Total Studio", semua.length],
    [
      "Total Kursi",
      semua.reduce((n, s) => n + s.jumlahBaris * s.kursiPerBaris, 0),
    ],
    ["Studio Berjadwal", berjadwal],
  ];

  return (
    <main className="space-y-6 p-6">
      <div className="space-y-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Studio</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur studio dan denah kursinya.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {ringkasan.map(([label, nilai]) => (
            <div
              key={label}
              className="rounded-lg border border-white/10 bg-card px-4 py-3"
            >
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums">{nilai}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="rounded-lg border border-white/10 bg-card p-5">
        <h2 className="mb-4 text-base font-semibold">Tambah Studio</h2>
        <StudioForm />
      </section>

      <section className="overflow-hidden rounded-lg border border-white/10 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-wide">Daftar Studio</h2>
          <form className="flex gap-2">
            <input
              name="cari"
              defaultValue={cari}
              aria-label="Cari studio"
              placeholder="Cari studio..."
              className="w-44 rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs"
            />
            <button className={btnBiasa}>Cari</button>
          </form>
          <span className="text-xs text-muted-foreground">
            Menampilkan {total ? skip + 1 : 0}–{skip + studios.length} dari{" "}
            {total} studio • Urut nama
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Nama</th>
                <th className="px-4 py-3.5">Denah</th>
                <th className="px-4 py-3.5">Kapasitas</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {studios.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-muted-foreground"
                  >
                    {cari
                      ? "Nggak ada studio yang cocok."
                      : "Belum ada studio."}
                  </td>
                </tr>
              ) : (
                studios.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4 font-medium">{s.nama}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-foreground/90">
                        {s.jumlahBaris} × {s.kursiPerBaris}
                      </span>
                    </td>
                    <td className="px-4 py-4 tabular-nums">
                      {s.jumlahBaris * s.kursiPerBaris} kursi
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <FormUbah studio={s} />
                        <TombolHapus id={s.id} nama={s.nama} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman studio"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5"
          >
            <p className="text-xs text-muted-foreground">
              Halaman {current} dari {totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              {current > 1 ? (
                <Link href={href(current - 1)} className={btnBiasa}>
                  Sebelumnya
                </Link>
              ) : (
                <span className={btnMati}>Sebelumnya</span>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={href(n)}
                  aria-current={n === current ? "page" : undefined}
                  className={
                    n === current
                      ? `${halamanBtn} border-primary bg-primary text-primary-foreground`
                      : btnBiasa
                  }
                >
                  {n}
                </Link>
              ))}
              {current < totalPages ? (
                <Link href={href(current + 1)} className={btnBiasa}>
                  Berikutnya
                </Link>
              ) : (
                <span className={btnMati}>Berikutnya</span>
              )}
            </div>
          </nav>
        )}
      </section>
    </main>
  );
}
