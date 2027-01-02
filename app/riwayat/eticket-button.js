"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function ETicketButton({ kode, film, studio, jadwal, kursi, total }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const qrValue = `TIXFLIX\nKode: ${kode}\nFilm: ${film}\nStudio: ${studio}\nJadwal: ${jadwal}\nKursi: ${kursi}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-[#e11d48]/50 bg-[#e11d48]/15 px-3.5 py-2 text-xs font-semibold text-[#fb7185] transition hover:bg-[#e11d48]/25"
      >
        Lihat E-Ticket
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`E-Ticket ${kode}`}
            className="w-full max-w-sm space-y-5 rounded-xl border border-white/15 bg-[#121216] p-6 text-white shadow-2xl print:max-w-md print:border-black/20 print:bg-white print:text-black print:shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-dashed border-white/20 pb-3 text-center print:border-black/20">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fb7185]">TixFlix E-Ticket</p>
              <p className="mt-1 font-mono text-lg font-bold tracking-wider">{kode}</p>
            </div>

            <div className="flex justify-center">
              <div className="rounded-lg bg-white p-3">
                <QRCodeSVG value={qrValue} size={180} level="M" />
              </div>
            </div>

            <dl className="space-y-2 border-t border-dashed border-white/20 pt-4 text-sm print:border-black/20">
              <div className="flex justify-between gap-3"><dt className="text-white/55 print:text-black/60">Film</dt><dd className="text-right font-semibold">{film}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-white/55 print:text-black/60">Studio</dt><dd className="text-right">{studio}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-white/55 print:text-black/60">Jadwal</dt><dd className="text-right">{jadwal}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-white/55 print:text-black/60">Kursi</dt><dd className="text-right font-mono font-semibold">{kursi}</dd></div>
              <div className="flex justify-between gap-3 border-t border-white/10 pt-2 print:border-black/15"><dt className="text-white/55 print:text-black/60">Total</dt><dd className="text-right font-bold text-[#fb7185]">{total}</dd></div>
            </dl>

            <div className="flex gap-2 print:hidden">
              <button type="button" onClick={() => window.print()} className="flex-1 rounded bg-[#e11d48] px-4 py-2 text-xs font-semibold text-white hover:bg-[#be123c]">Cetak</button>
              <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
