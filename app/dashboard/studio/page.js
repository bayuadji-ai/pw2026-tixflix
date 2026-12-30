import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import StudioForm from "./form";

export const metadata = {
  title: "Studio | TixFlix",
  description: "Kelola studio",
};

export default async function Page() {
  await requireAdmin();
  const studios = await prisma.studio.findMany({ orderBy: { nama: "asc" } });

  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">Kelola Studio</h1>
      <StudioForm />
      {studios.length === 0 ? (
        <p>Belum ada studio.</p>
      ) : (
        <ul>
          {studios.map((s) => (
            <li key={s.id}>
              {s.nama}: {s.jumlahBaris} baris x {s.kursiPerBaris} kursi
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
