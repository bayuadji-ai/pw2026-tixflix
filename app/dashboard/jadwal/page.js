import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { createJadwal, deleteJadwal } from "./actions";
import AutoRefreshJadwal from "./auto-refresh";
import BersihkanJadwalButton from "./bersihkan-button";
import JadwalForm from "./form";
import UbahJadwalModal from "./ubah";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kelola Jadwal | TixFlix",
};

const PAGE_SIZE = 6;

const FILTER_TABS = [
  { key: "aktif", label: "Aktif" },
  { key: "akan_datang", label: "Akan Datang" },
  { key: "sedang_tayang", label: "Sedang Tayang" },
  { key: "selesai", label: "Selesai" },
  { key: "semua", label: "Semua" },
];

const VALID_STATUS = new Set(FILTER_TABS.map((t) => t.key));

const STATUS_META = {
  akan_datang: {
    label: "Akan Datang",
    className: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  },
  sedang_tayang: {
    label: "Sedang Tayang",
    className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    dot: true,
  },
  selesai: {
    label: "Selesai",
    className: "border-white/10 bg-white/[0.05] text-muted-foreground",
  },
};

const EMPTY_MESSAGE = {
  aktif: "Tidak ada jadwal aktif saat ini.",
  akan_datang: "Belum ada jadwal yang akan datang.",
  sedang_tayang: "Tidak ada film yang sedang tayang saat ini.",
  selesai: "Belum ada jadwal yang selesai.",
  semua: "Belum ada jadwal tayang.",
};

function formatWib(date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function formatJamWib(date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(date));
}

function getStatusJadwal(mulai, durasiMenit, nowMs) {
  const startMs = new Date(mulai).getTime();
  const endMs = startMs + durasiMenit * 60 * 1000;
  let status = "selesai";
  if (nowMs < startMs) status = "akan_datang";
  else if (nowMs < endMs) status = "sedang_tayang";
  return { status, selesaiDate: new Date(endMs) };
}

function buildJadwalHref({ status = "aktif", page = 1 } = {}) {
  const params = new URLSearchParams();
  if (status && status !== "aktif") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/dashboard/jadwal?${qs}` : "/dashboard/jadwal";
}

export default async function JadwalPage({ searchParams }) {
  await requireAdmin();

  const resolvedParams = await searchParams;
  const rawStatus =
    typeof resolvedParams?.status === "string"
      ? resolvedParams.status
      : "aktif";
  const currentStatus = VALID_STATUS.has(rawStatus) ? rawStatus : "aktif";

  const rawPage = Number(resolvedParams?.page ?? 1);
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const [allJadwals, ticketAgg, films, studios] = await Promise.all([
    prisma.jadwal.findMany({
      include: {
        film: { select: { judul: true, durasiMenit: true } },
        studio: { select: { nama: true, jumlahBaris: true, kursiPerBaris: true } },
        _count: { select: { tiket: true } },
      },
      orderBy: { mulai: "asc" },
    }),
    prisma.tiket.aggregate({ _count: { _all: true } }),
    prisma.film.findMany({ orderBy: { judul: "asc" } }),
    prisma.studio.findMany({ orderBy: { nama: "asc" } }),
  ]);

  const nowMs = Date.now();
  const annotated = allJadwals.map((j) => ({
    jadwal: j,
    ...getStatusJadwal(j.mulai, j.film.durasiMenit, nowMs),
  }));

  const counts = {
    aktif: 0,
    akan_datang: 0,
    sedang_tayang: 0,
    selesai: 0,
    semua: annotated.length,
  };
  let hapusSelesaiCount = 0;

  for (const row of annotated) {
    counts[row.status] += 1;
    if (row.status !== "selesai") counts.aktif += 1;
    if (row.status === "selesai" && row.jadwal._count.tiket === 0) {
      hapusSelesaiCount += 1;
    }
  }

  let filtered = annotated;
  if (currentStatus === "aktif") {
    filtered = annotated.filter((row) => row.status !== "selesai");
  } else if (currentStatus === "akan_datang") {
    filtered = annotated.filter((row) => row.status === "akan_datang");
  } else if (currentStatus === "sedang_tayang") {
    filtered = annotated.filter((row) => row.status === "sedang_tayang");
  } else if (currentStatus === "selesai") {
    filtered = annotated
      .filter((row) => row.status === "selesai")
      .slice()
      .reverse();
  }

  const totalJadwal = annotated.length;
  const jadwalTerkunci = annotated.filter(
    (row) => row.jadwal._count.tiket > 0
  ).length;
  const totalTiket = ticketAgg?._count?._all ?? 0;

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(skip, skip + PAGE_SIZE);

  const startItem = totalFiltered === 0 ? 0 : skip + 1;
  const endItem = Math.min(skip + pageRows.length, totalFiltered);
  const sortLabel =
    currentStatus === "selesai" ? "Urut terbaru selesai" : "Urut jam mulai";

  return (
    <main className="space-y-6 p-6">
      <AutoRefreshJadwal intervalMs={60000} />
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
            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
              {counts.aktif} aktif · {counts.selesai} selesai
            </p>
          </div>

          <div className="rounded-lg border border-white/10 bg-card px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Jadwal Terkunci
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {jadwalTerkunci}
            </p>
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold tracking-wide">
              Daftar Jadwal Tayang
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Menampilkan {startItem}–{endItem} dari {totalFiltered} jadwal •{" "}
              {sortLabel}
            </p>
          </div>
          <BersihkanJadwalButton count={hapusSelesaiCount} />
        </div>

        <nav
          aria-label="Filter status jadwal"
          className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-white/[0.015] px-5 py-3"
        >
          {FILTER_TABS.map((tab) => {
            const active = tab.key === currentStatus;
            return (
              <Link scroll={false}
                key={tab.key}
                href={buildJadwalHref({ status: tab.key, page: 1 })}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                    active
                      ? "bg-black/20 text-primary-foreground"
                      : "bg-white/[0.08] text-foreground/80"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Film</th>
                <th className="px-4 py-3.5">Studio</th>
                <th className="px-4 py-3.5">Mulai (WIB)</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Harga</th>
                <th className="whitespace-nowrap px-4 py-3.5 text-center">Tiket / Kursi</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-muted-foreground"
                  >
                    {EMPTY_MESSAGE[currentStatus] ?? "Belum ada jadwal tayang."}
                  </td>
                </tr>
              ) : (
                pageRows.map(({ jadwal: j, status, selesaiDate }) => {
                  const terjual = j._count.tiket;
                  const terkunci = terjual > 0;
                  const kapasitas = j.studio.jumlahBaris * j.studio.kursiPerBaris;
                  const sisa = Math.max(0, kapasitas - terjual);
                  const persenTerisi = kapasitas > 0 ? Math.min(100, Math.round((terjual / kapasitas) * 100)) : 0;
                  const penuh = kapasitas > 0 && sisa === 0;
                  const hampirPenuh = kapasitas > 0 && !penuh && sisa / kapasitas <= 0.2;
                  const meta = STATUS_META[status];
                  return (
                    <tr
                      key={j.id}
                      className={`transition-colors hover:bg-white/[0.03] ${
                        status === "selesai" ? "opacity-75" : ""
                      }`}
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">
                          {j.film.judul}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {j.film.durasiMenit} menit
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex whitespace-nowrap rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-foreground/90">
                          {j.studio.nama}
                        </span>
                      </td>
                      <td className="px-4 py-4 tabular-nums">
                        <p className="text-foreground/90">
                          {formatWib(j.mulai)} WIB
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Selesai {formatJamWib(selesaiDate)} WIB
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium ${meta.className}`}
                        >
                          {meta.dot && (
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                          )}
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-medium tabular-nums">
                        Rp{j.harga.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <span className={`inline-flex min-w-12 justify-center whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${penuh ? "border border-primary/40 bg-primary/10 text-primary" : terkunci ? "border border-amber-400/30 bg-amber-400/10 text-amber-200" : "bg-white/[0.07] text-muted-foreground"}`}>
                            {terjual} / {kapasitas}
                          </span>
                          {status === "selesai" ? (
                            <span className="whitespace-nowrap text-[11px] text-muted-foreground tabular-nums">Terisi {persenTerisi}%</span>
                          ) : penuh ? (
                            <span className="whitespace-nowrap text-[11px] font-medium text-primary">Penuh</span>
                          ) : (
                            <span className={`whitespace-nowrap text-[11px] tabular-nums ${hampirPenuh ? "font-medium text-amber-300" : "text-muted-foreground"}`}>Sisa {sisa}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {terkunci ? (
                          <span className="inline-flex whitespace-nowrap rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-muted-foreground">
                            Sudah ada tiket
                          </span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="[&_a,button]:rounded-md [&_a,button]:border [&_a,button]:border-sky-400/30 [&_a,button]:bg-sky-400/10 [&_a,button]:px-3 [&_a,button]:py-1.5 [&_a,button]:text-xs [&_a,button]:font-medium [&_a,button]:text-sky-300 [&_a,button]:transition [&_a,button]:hover:bg-sky-400/20">
                              <UbahJadwalModal
                                jadwal={j}
                                films={films}
                                studios={studios}
                              />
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
              Halaman{" "}
              <span className="font-semibold text-foreground">
                {currentPage}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-foreground">
                {totalPages}
              </span>
            </p>

            <div className="flex items-center gap-1.5">
              {currentPage > 1 ? (
                <Link scroll={false}
                  href={buildJadwalHref({
                    status: currentStatus,
                    page: currentPage - 1,
                  })}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium transition hover:bg-white/[0.08]"
                >
                  Sebelumnya
                </Link>
              ) : (
                <span className="cursor-not-allowed rounded-md border border-white/10 px-3 py-1.5 text-xs opacity-40">
                  Sebelumnya
                </span>
              )}

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <Link scroll={false}
                    key={pageNum}
                    href={buildJadwalHref({
                      status: currentStatus,
                      page: pageNum,
                    })}
                    aria-current={pageNum === currentPage ? "page" : undefined}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium tabular-nums transition ${
                      pageNum === currentPage
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                    }`}
                  >
                    {pageNum}
                  </Link>
                )
              )}

              {currentPage < totalPages ? (
                <Link scroll={false}
                  href={buildJadwalHref({
                    status: currentStatus,
                    page: currentPage + 1,
                  })}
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
