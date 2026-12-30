import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Tentang | TixFlix",
  description: "Profil aplikasi TixFlix, tim pengembang, dan atribusi TMDB",
};

const tim = [
  { nama: "Bayu", peran: "Auth, Role, Layout, Studio, Deploy" },
  { nama: "Rafi", peran: "Beranda, Katalog, Detail Film, Tentang, TMDB" },
  { nama: "Rian", peran: "CRUD Film & Genre, REST API" },
  { nama: "Kevin", peran: "CRUD Jadwal, Ringkasan Admin" },
  { nama: "Bagas", peran: "Pilih Kursi, Pemesanan, Riwayat" },
];

export default function TentangPage() {
  return (
    <main className="flex flex-col gap-10 p-6">
      <section className="border-b-2 border-foreground pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          Tentang Aplikasi
        </p>
        <h1 className="font-heading mt-2 text-4xl font-black">
          TixFlix<span className="text-accent">.</span>
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          TixFlix adalah aplikasi web pemesanan tiket bioskop yang memudahkan
          penonton melihat film yang sedang tayang, memeriksa jadwal serta
          ketersediaan kursi secara langsung, dan memesan tiket tanpa perlu
          antre di loket.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold">Tim Pengembang</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tim.map((anggota) => (
            <div key={anggota.nama} className="border bg-card p-4">
              <h3 className="font-heading text-lg font-bold">{anggota.nama}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {anggota.peran}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border bg-card p-6">
        <h2 className="font-heading text-xl font-bold">Atribusi Data TMDB</h2>
        <div className="flex flex-wrap items-center gap-4">
          <img
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="Logo TMDB"
            className="h-5"
          />
          <p className="text-sm text-muted-foreground">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
        </div>
      </section>

      <div>
        <Button asChild>
          <Link href="/film">Lihat Katalog Film</Link>
        </Button>
      </div>
    </main>
  );
}