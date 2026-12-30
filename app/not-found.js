import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Tidak Ditemukan | TixFlix",
  description: "Halaman tidak ditemukan",
};

export default function NotFound() {
  return (
    <main className="px-6 py-14 text-center">
      <p className="font-heading text-8xl font-black text-accent">404</p>
      <h1 className="font-heading mt-3 text-2xl font-bold">
        Halaman tidak ditemukan
      </h1>
      <Button asChild className="mt-6">
        <Link href="/">Kembali ke Beranda</Link>
      </Button>
    </main>
  );
}
