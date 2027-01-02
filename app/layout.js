import Link from "next/link";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CinemaBackdrop from "@/components/CinemaBackdrop";

const sans = Plus_Jakarta_Sans({ variable: "--font-sans", subsets: ["latin"] });
const heading = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "TixFlix",
  description: "Pemesanan tiket bioskop online",
};

const kolom = [
  [
    "Jelajahi",
    [
      ["/film", "Film"],
      ["/populer", "Film Populer"],
      ["/tentang", "Tentang"],
    ],
  ],
  [
    "Akun",
    [
      ["/login", "Masuk"],
      ["/register", "Daftar"],
      ["/riwayat", "Riwayat"],
    ],
  ],
];

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${sans.variable} ${heading.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip">
        <CinemaBackdrop />
        <Navbar />
        <div className="mx-auto w-full max-w-6xl flex-1">{children}</div>
        <footer className="mt-12 bg-card sm:mt-16">
          <div className="h-1 bg-gradient-to-r from-primary via-accent to-transparent" />
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-12">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-10">
              <div className="col-span-2">
                <p className="font-heading text-2xl font-extrabold">
                  Tix<span className="text-accent">Flix</span>
                </p>
                <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                  Pilih film, ambil kursi favorit, langsung nonton. Tanpa antre
                  di loket.
                </p>
              </div>
              {kolom.map(([judul, links]) => (
                <nav
                  key={judul}
                  aria-label={judul}
                  className="flex flex-col items-start gap-2 text-sm"
                >
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-accent">
                    {judul}
                  </p>
                  {links.map(([href, label]) => (
                    <Link
                      key={href}
                      href={href}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:mt-10 sm:flex-row sm:justify-between">
              <p>© 2026 TixFlix. Tugas Besar Praktikum Web 2026/2027.</p>
              <p>Bayu · Rafi · Rian · Kevin · Bagas</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}