import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata = {
  title: "TixFlix",
  description: "Pemesanan tiket bioskop online",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${geist.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="mx-auto w-full max-w-6xl flex-1">{children}</div>
        <footer className="border-t-2 border-foreground py-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          TixFlix © 2026
        </footer>
      </body>
    </html>
  );
}
