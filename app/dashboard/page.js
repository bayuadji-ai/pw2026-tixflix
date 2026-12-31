import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const metadata = {
  title: "Ringkasan Admin | TixFlix",
};

export default async function DashboardPage() {
  const session = await requireAdmin();

  const [jumlahFilm, jadwalMendatang, tiketTerjual, genres, studios] =
    await Promise.all([
      prisma.film.count(),
      prisma.jadwal.count({ where: { mulai: { gte: new Date() } } }),
      prisma.tiket.count(),
      prisma.genre.findMany({
        include: { _count: { select: { films: true } } },
        orderBy: { nama: "asc" },
      }),
      prisma.studio.count(),
    ]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ringkasan Admin</h1>
          <p className="text-sm text-muted-foreground">
            Halo admin, {session?.name || "Admin"}. Ringkasan operasional
            TixFlix saat ini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/jadwal"
            className="rounded bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            + Kelola Jadwal
          </Link>
          <Link
            href="/dashboard/film"
            className="rounded border border-white/15 bg-card px-3.5 py-2 text-xs font-medium hover:border-primary/60"
          >
            Kelola Film
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Jumlah Film
          </p>
          <p className="mt-2 text-3xl font-bold">{jumlahFilm}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {studios} studio terdaftar
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Jadwal Mendatang
          </p>
          <p className="mt-2 text-3xl font-bold">{jadwalMendatang}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Tersinkron dengan WIB
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-card p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Tiket Terjual
          </p>
          <p className="mt-2 text-3xl font-bold">{tiketTerjual}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Mengunci jadwal terkait
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-white/10 bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Film per Genre</h2>
          <span className="text-xs text-muted-foreground">
            {genres.length} kategori
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {genres.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between rounded-md border border-white/10 bg-background/60 px-4 py-3"
            >
              <span className="text-sm font-medium">{g.nama}</span>
              <span className="rounded bg-white/10 px-2.5 py-1 text-xs font-semibold tabular-nums">
                {g._count.films} film
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
