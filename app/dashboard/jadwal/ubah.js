"use client";

import { useState, useTransition } from "react";
import { updateJadwal } from "./actions";

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function toWibInputValue(date) {
  const wibDate = new Date(new Date(date).getTime() + WIB_OFFSET_MS);
  return wibDate.toISOString().slice(0, 16);
}

export default function UbahJadwalModal({ jadwal, films, studios }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData) {
    setMessage("");
    startTransition(async () => {
      const res = await updateJadwal(jadwal.id, formData);
      setIsError(!res?.ok);
      setMessage(res?.message || "");
      if (res?.ok) setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-sky-400 hover:underline"
      >
        Ubah
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-lg border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Ubah Jadwal</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Tutup
              </button>
            </div>

            <form action={handleSubmit} className="space-y-3">
              <select
                name="filmId"
                defaultValue={jadwal.filmId}
                required
                className="w-full rounded border bg-background px-3 py-2 text-sm"
              >
                {films.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.judul} ({f.durasiMenit} mnt)
                  </option>
                ))}
              </select>

              <select
                name="studioId"
                defaultValue={jadwal.studioId}
                required
                className="w-full rounded border bg-background px-3 py-2 text-sm"
              >
                {studios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama}
                  </option>
                ))}
              </select>

              <input
                type="datetime-local"
                name="mulaiWib"
                defaultValue={toWibInputValue(jadwal.mulai)}
                required
                className="w-full rounded border bg-background px-3 py-2 text-sm"
              />

              <input
                type="number"
                name="harga"
                min={1}
                defaultValue={jadwal.harga}
                required
                className="w-full rounded border bg-background px-3 py-2 text-sm"
              />

              {message && (
                <p
                  className={`text-xs ${isError ? "text-red-400" : "text-emerald-400"}`}
                >
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded border px-3 py-1.5 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded bg-primary px-4 py-1.5 text-xs font-medium disabled:opacity-50"
                >
                  {isPending ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
