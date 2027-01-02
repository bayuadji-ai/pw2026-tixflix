"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MAX_KURSI_PER_PESANAN } from "@/lib/booking";
import { pesanTiket } from "./actions";

function formatIdr(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function SeatPicker({
  jadwalId,
  harga,
  rows,
  bookedSeats,
  isLoggedIn,
  isExpired,
}) {
  const router = useRouter();
  const bookedSet = new Set(bookedSeats);
  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  function toggleSeat(seat) {
    if (bookedSet.has(seat) || isExpired || isPending) return;
    setFeedback(null);

    setSelected((prev) => {
      if (prev.includes(seat)) {
        return prev.filter((item) => item !== seat);
      }
      if (prev.length >= MAX_KURSI_PER_PESANAN) {
        setFeedback({
          type: "error",
          message: `Maksimal ${MAX_KURSI_PER_PESANAN} kursi per pesanan.`,
        });
        return prev;
      }
      return [...prev, seat];
    });
  }

  function handleSubmit() {
    setFeedback(null);

    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/pesan/${jadwalId}`)}`);
      return;
    }

    if (selected.length === 0) {
      setFeedback({ type: "error", message: "Pilih minimal 1 kursi dulu." });
      return;
    }

    startTransition(async () => {
      const result = await pesanTiket(jadwalId, selected);
      if (!result.ok) {
        setFeedback({ type: "error", message: result.error });
        router.refresh();
        if (result.redirectTo) {
          router.push(result.redirectTo);
        }
        return;
      }

      router.push(`/riwayat?kode=${encodeURIComponent(result.kode)}`);
      router.refresh();
    });
  }

  const totalHarga = selected.length * harga;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-wider">
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-white/25 bg-white/5" />
          Kosong
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-[#e11d48] bg-[#e11d48]" />
          Dipilih
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-white/10 bg-white/15 opacity-60" />
          Terjual
        </span>
        <span className="ml-auto text-white/60">
          Maks. {MAX_KURSI_PER_PESANAN} kursi / pesanan
        </span>
      </div>

      <div className="rounded border border-white/15 bg-black/50 p-4 sm:p-6">
        <div className="mb-6 rounded bg-white/15 py-2 text-center text-xs font-semibold tracking-[0.25em] text-white/80">
          LAYAR BIOSKOP
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="mx-auto flex w-fit flex-col gap-2">
            {rows.map((row) => (
              <div key={row.rowLabel} className="flex items-center gap-2">
                <span className="w-6 text-center text-xs font-semibold text-white/50">
                  {row.rowLabel}
                </span>
                <div className="flex gap-1.5">
                  {row.seats.map((seat) => {
                    const isBooked = bookedSet.has(seat);
                    const isSelected = selected.includes(seat);

                    let btnClass =
                      "border-white/25 bg-white/5 text-white hover:border-white/60";
                    let statusLabel = "Kosong";

                    if (isBooked) {
                      btnClass =
                        "cursor-not-allowed border-white/10 bg-white/15 text-white/40 line-through";
                      statusLabel = "Terjual";
                    } else if (isSelected) {
                      btnClass =
                        "border-[#e11d48] bg-[#e11d48] text-white font-semibold";
                      statusLabel = "Dipilih";
                    }

                    return (
                      <button
                        key={seat}
                        type="button"
                        disabled={isBooked || isExpired || isPending}
                        onClick={() => toggleSeat(seat)}
                        aria-label={`Kursi ${seat} - ${statusLabel}`}
                        title={`Kursi ${seat} (${statusLabel})`}
                        className={`h-9 w-11 rounded border text-xs transition ${btnClass}`}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className="rounded border border-red-500/50 bg-red-500/15 px-4 py-3 text-sm text-red-200"
        >
          {feedback.message}
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 rounded border border-white/15 bg-white/[0.03] p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-white/60">
            Kursi dipilih ({selected.length}/{MAX_KURSI_PER_PESANAN})
          </p>
          <p className="text-sm font-medium text-white">
            {selected.length > 0 ? selected.join(", ") : "Belum ada kursi dipilih"}
          </p>
          <p className="text-lg font-bold text-[#fb7185]">
            Total: {formatIdr(totalHarga)}
          </p>
        </div>

        <button
          type="button"
          disabled={isExpired || isPending || (isLoggedIn && selected.length === 0)}
          onClick={handleSubmit}
          className="rounded bg-[#e11d48] px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-[#be123c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isExpired
            ? "Jadwal Sudah Mulai"
            : isPending
              ? "Memproses..."
              : isLoggedIn
                ? "Konfirmasi Pesanan"
                : "Login untuk Pesan"}
        </button>
      </div>
    </div>
  );
}