"use client";

import { useState, useTransition } from "react";

export default function JadwalForm({ films, studios, onSubmit, submitLabel = "Simpan Jadwal" }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleAction(formData) {
    setMessage("");
    startTransition(async () => {
      const res = await onSubmit(formData);
      setIsError(!res?.ok);
      setMessage(res?.message || "");
    });
  }

  return (
    <form action={handleAction} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
      <select name="filmId" required className="rounded border bg-card px-3 py-2 text-sm">
        <option value="">Pilih Film</option>
        {films.map((f) => (
          <option key={f.id} value={f.id}>
            {f.judul} ({f.durasiMenit} mnt)
          </option>
        ))}
      </select>

      <select name="studioId" required className="rounded border bg-card px-3 py-2 text-sm">
        <option value="">Pilih Studio</option>
        {studios.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nama}
          </option>
        ))}
      </select>

      <input
        type="datetime-local"
        name="mulaiWib"
        required
        className="rounded border bg-card px-3 py-2 text-sm"
      />

      <div className="flex gap-2">
        <input
          type="number"
          name="harga"
          min={1}
          placeholder="Harga (Rp)"
          required
          className="w-full rounded border bg-card px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={isPending}
          className="shrink-0 rounded bg-primary px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {isPending ? "..." : submitLabel}
        </button>
      </div>

      {message && (
        <p className={`sm:col-span-4 text-sm ${isError ? "text-red-400" : "text-emerald-400"}`}>
          {message}
        </p>
      )}
    </form>
  );
}