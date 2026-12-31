import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { createJadwal, deleteJadwal } from "./actions";
import JadwalForm from "./form";
import UbahJadwalModal from "./ubah";

export const metadata = {
  title: "Kelola Jadwal | TixFlix",
};

function formatWib(date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default async function JadwalPage() {
  await requireAdmin();

  const [jadwals, films, studios] = await Promise.all([
    prisma.jadwal.findMany({
      include: {
        film: { select: { judul: true, durasiMenit: true } },
        studio: { select: { nama: true } },
        _count: { select: { tiket: true } },
      },
      orderBy: { mulai: "asc" },
    }),
    prisma.film.findMany({ orderBy: { judul: "asc" } }),
    prisma.studio.findMany({ orderBy: { nama: "asc" } }),
  ]);

  return (
    <main className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kelola Jadwal</h1>
        <p className="text-sm text-muted-foreground">
          Input waktu dalam WIB. Sistem otomatis mengecek anti-bentrok dan
          proteksi tiket.
        </p>
      </div>

      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-base font-semibold">Tambah Jadwal</h2>
        <JadwalForm films={films} studios={studios} onSubmit={createJadwal} />
      </section>

      <section className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3">Film</th>
              <th className="p-3">Studio</th>
              <th className="p-3">Mulai (WIB)</th>
              <th className="p-3">Harga</th>
              <th className="p-3">Tiket</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {jadwals.map((j) => (
              <tr key={j.id} className="border-b last:border-0">
                <td className="p-3 font-medium">{j.film.judul}</td>
                <td className="p-3">{j.studio.nama}</td>
                <td className="p-3">{formatWib(j.mulai)} WIB</td>
                <td className="p-3">Rp{j.harga.toLocaleString("id-ID")}</td>
                <td className="p-3">{j._count.tiket}</td>
                <td className="p-3">
                  {j._count.tiket > 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Terkunci
                    </span>
                  ) : (
                    <div className="flex items-center gap-3">
                      <UbahJadwalModal
                        jadwal={j}
                        films={films}
                        studios={studios}
                      />
                      <form
                        action={async () => {
                          "use server";
                          await deleteJadwal(j.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="text-xs text-red-400 hover:underline"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
