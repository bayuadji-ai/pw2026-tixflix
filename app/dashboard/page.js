import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const metadata = {
  title: "Dashboard | TixFlix",
  description: "Halaman admin TixFlix",
};

export default async function Page() {
  const { user } = await requireAdmin();

  const [totalFilm, jadwalMendatang, tiketTerjual, genreStats] =
    await Promise.all([
      prisma.film.count(),
      prisma.jadwal.count({
        where: {
          mulai: { gt: new Date() },
        },
      }),
      prisma.tiket.count(),
      prisma.genre.findMany({
        include: {
          _count: {
            select: { films: true },
          },
        },
        orderBy: { nama: "asc" },
      }),
    ]);

  return (
    <main className="p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Ringkasan Admin</h1>
        <p className="text-sm text-muted-foreground">
          Halo admin, {user.name}. Berikut ringkasan data TixFlix saat ini.
        </p>
      </div>

      {/* 3 Kartu Angka Utama */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-card p-5">
          <p className="text-sm text-muted-foreground">Jumlah Film</p>
          <p className="mt-2 text-3xl font-bold">{totalFilm}</p>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <p className="text-sm text-muted-foreground">Jadwal Mendatang</p>
          <p className="mt-2 text-3xl font-bold">{jadwalMendatang}</p>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <p className="text-sm text-muted-foreground">Tiket Terjual</p>
          <p className="mt-2 text-3xl font-bold">{tiketTerjual}</p>
        </div>
      </section>

      {/* Rincian Film per Genre */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Film per Genre</h2>

        {genreStats.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada data genre.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {genreStats.map((genre) => (
              <div
                key={genre.id}
                className="flex items-center justify-between rounded-lg border bg-card px-4 py-3"
              >
                <span className="text-sm font-medium">{genre.nama}</span>
                <span className="rounded bg-muted px-2 py-0.5 text-sm font-semibold">
                  {genre._count.films}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
