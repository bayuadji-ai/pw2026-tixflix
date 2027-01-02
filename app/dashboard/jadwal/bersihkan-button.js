"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteExpiredUnusedJadwal } from "./actions";

export default function BersihkanJadwalButton({ count }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState(null);

  if (count <= 0 && !feedback) return null;

  function handleClick() {
    const confirmed = window.confirm(
      `Hapus ${count} jadwal yang sudah selesai dan belum memiliki tiket (0 tiket)?\n\nJadwal yang sudah punya tiket tidak akan disentuh.`
    );
    if (!confirmed) return;

    setFeedback(null);
    startTransition(async () => {
      try {
        const res = await deleteExpiredUnusedJadwal();
        setFeedback(res);
        router.refresh();
      } catch {
        setFeedback({
          ok: false,
          message: "Gagal menghapus jadwal selesai. Coba lagi.",
        });
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {feedback && (
        <span
          className={`text-xs ${
            feedback.ok ? "text-emerald-300" : "text-primary"
          }`}
        >
          {feedback.message}
        </span>
      )}
      {count > 0 && (
        <button
          type="button"
          onClick={handleClick}
          disabled={isPending}
          className="rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending
            ? "Menghapus..."
            : `Hapus Selesai (0 Tiket) · ${count}`}
        </button>
      )}
    </div>
  );
}
