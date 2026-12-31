import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { createJadwal, deleteJadwal } from "./actions";
import JadwalForm from "./form";
import UbahJadwalModal from "./ubah";

export const metadata = {
  title: "Kelola Jadwal | TixFlix",
};

const PAGE_SIZE = 6;

function formatWib(date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function buildPageHref(page) {
  return page <= 1 ? "/dashboard/jadwal" : `/dashboard/jadwal?page=${page}`;
}

export default async function JadwalPage({ searchParams }) {
  await requireAdmin();

  const resolvedParams = await searchParams;
  const rawPage = Number(resolvedParams?.page ?? 1);
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const [totalJadwal, ticketAgg, lockedCount, films, studios] = await Promise.all([
    prisma.jadwal.count(),
    prisma.tiket.aggregate({ _count: { _all: true } }),
    prisma.jadwal.count({
      where: { tiket: { some: {} } },
    }),
    prisma.film.findMany({ orderBy: { judul: "asc" } }),
    prisma.studio.findMany({ orderBy: { nama: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalJadwal / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * PAGE_SIZE;

  const jadwals = await prisma.jadwal.findMany({
    skip,
    take: PAGE_SIZE,
    include: {
      film: { select: { judul: true, durasiMenit: true } },
      studio: { select: { nama: true } },
      _count: { select: { tiket: true } },
    },
    orderBy: { mulai: "asc" },
  });

  const totalTiket = ticketAgg?._count?._all ?? 0;
  const jadwalTerkunci = lockedCount;
  const startItem = totalJadwal === 0 ? 0 : skip + 1;
  const endItem = Math.min(skip + jadwals.length, totalJadwal);

  return (
    <main className="space-y-6 p-6">
      <div className="space-y-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kelola Jadwal</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur jadwal tayang film, studio, dan harga tiket.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Total Jadwal
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">{totalJadwal}</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Jadwal Terkunci
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">{jadwalTerkunci}</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Tiket Terjual
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">{totalTiket}</p>
          </div>
        </div>
      </div>

      <section className="rounded-lg border border-white/10 bg-card p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold">Tambah Jadwal</h2>
        </div>
        <div className="[&_input]:min-w-0 [&_select]:min-w-0">
          <JadwalForm films={films} studios={studios} onSubmit={createJadwal} />
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-white/10 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-wide">Daftar Jadwal Tayang</h2>
          <span className="text-xs text-muted-foreground">
            Menampilkan {startItem}–{endItem} dari {totalJadwal} jadwal • Urut jam mulai
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Film</th>
                <th className="px-4 py-3.5">Studio</th>
                <th className="px-4 py-3.5">Mulai (WIB)</th>
                <th className="px-4 py-3.5">Harga</th>
                <th className="px-4 py-3.5 text-center">Tiket</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {jadwals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">
                    Belum ada jadwal tayang.
                  </td>
                </tr>
              ) : (
                jadwals.map((j) => {
                  const terkunci = j._count.tiket > 0;
                  return (
                    <tr key={j.id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">{j.film.judul}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {j.film.durasiMenit} menit
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-foreground/90">
                          {j.studio.nama}
                        </span>
                      </td>
                      <td className="px-4 py-4 tabular-nums text-foreground/90">
                        {formatWib(j.mulai)} WIB
                      </td>
                      <td className="px-4 py-4 font-medium tabular-nums">
                        Rp{j.harga.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex min-w-7 justify-center rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${
                            terkunci
                              ? "border border-amber-400/30 bg-amber-400/10 text-amber-200"
                              : "bg-white/[0.07] text-muted-foreground"
                          }`}
                        >
                          {j._count.tiket}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {terkunci ? (
                          <span className="inline-flex rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground">
                            Sudah ada tiket
                          </span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="[&_a,button]:rounded-md [&_a,button]:border [&_a,button]:border-sky-400/30 [&_a,button]:bg-sky-400/10 [&_a,button]:px-3 [&_a,button]:py-1.5 [&_a,button]:text-xs [&_a,button]:font-medium [&_a,button]:text-sky-300 [&_a,button]:transition [&_a,button]:hover:bg-sky-400/20">
                              <UbahJadwalModal jadwal={j} films={films} studios={studios} />
                            </div>
                            <form
                              action={async () => {
                                "use server";
                                await deleteJadwal(j.id);
                              }}
                            >
                              <button
                                type="submit"
                                className="rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20"
                              >
                                Hapus
                              </button>
                            </form>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman jadwal"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5"
          >
            <p className="text-xs text-muted-foreground">
              Halaman <span className="font-semibold text-foreground">{currentPage}</span> dari{" "}
              <span className="font-semibold text-foreground">{totalPages}</span>
            </p>

            <div className="flex items-center gap-1.5">
              {currentPage > 1 ? (
                <Link
                  href={buildPageHref(currentPage - 1)}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium transition hover:bg-white/[0.08]"
                >
                  Sebelumnya
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-md border border-white/10 px-3 py-1.5 text-xs opacity-40">
                  Sebelumnya
                </span>
              )}

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <Link
                  key={pageNum}
                  href={buildPageHref(pageNum)}
                  aria-current={pageNum === currentPage ? "page" : undefined}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium tabular-nums transition ${
                    pageNum === currentPage
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                  }`}
                >
                  {pageNum}
                </Link>
              ))}

              {currentPage < totalPages ? (
                <Link
                  href={buildPageHref(currentPage + 1)}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium transition hover:bg-white/[0.08]"
                >
                  Berikutnya
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-md border border-white/10 px-3 py-1.5 text-xs opacity-40">
                  Berikutnya
                </span>
              )}
            </div>
          </nav>
        )}
      </section>
    </main>
  );
}