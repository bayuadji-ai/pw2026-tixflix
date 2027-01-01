"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function JadwalForm({ films, studios, onSubmit }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await onSubmit(formData);
      if (!res?.ok) {
        setError(res?.message || "Gagal menambahkan jadwal.");
        return;
      }
      setSuccess(res.message || "Jadwal berhasil ditambahkan.");
      form.reset();
      router.refresh();
    });
  }

  const fieldClass =
    "w-full rounded-md border border-white/15 bg-background/80 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-1 focus:ring-primary/40";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="filmId"
            className="text-xs font-medium text-muted-foreground"
          >
            Film
          </label>
          <select id="filmId" name="filmId" required className={fieldClass}>
            <option value="">Pilih Film</option>
            {films.map((f) => (
              <option key={f.id} value={f.id}>
                {f.judul} ({f.durasiMenit} mnt)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="studioId"
            className="text-xs font-medium text-muted-foreground"
          >
            Studio
          </label>
          <select id="studioId" name="studioId" required className={fieldClass}>
            <option value="">Pilih Studio</option>
            {studios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="mulaiWib"
            className="text-xs font-medium text-muted-foreground"
          >
            Mulai Tayang (WIB)
          </label>
          <input
            id="mulaiWib"
            name="mulaiWib"
            type="datetime-local"
            required
            className={`${fieldClass} tabular-nums`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="harga"
            className="text-xs font-medium text-muted-foreground"
          >
            Harga Tiket
          </label>
          <div className="flex items-center overflow-hidden rounded-md border border-white/15 bg-background/80 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/40">
            <span className="border-r border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-muted-foreground">
              Rp
            </span>
            <input
              id="harga"
              name="harga"
              type="number"
              min={1000}
              step={500}
              placeholder="35000"
              required
              className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-foreground outline-none tabular-nums"
            />
          </div>
        </div>
      </div>

      {(error || success) && (
        <p
          className={`rounded-md border px-3 py-2 text-xs ${
            error
              ? "border-red-500/40 bg-red-500/10 text-red-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {error || success}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="text-xs text-muted-foreground">
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? "Menyimpan..." : "Simpan Jadwal"}
        </button>
      </div>
    </form>
  );
}