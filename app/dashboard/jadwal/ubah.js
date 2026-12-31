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

  function handleClose() {
    if (isPending) return;
    setOpen(false);
    setMessage("");
    setIsError(false);
  }

  function handleSubmit(formData) {
    setMessage("");
    startTransition(async () => {
      const res = await updateJadwal(jadwal.id, formData);
      setIsError(!res?.ok);
      setMessage(res?.message || "");
      if (res?.ok) {
        setOpen(false);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setIsError(false);
          setOpen(true);
        }}
        className="rounded border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-300 transition hover:bg-sky-500/20"
      >
        Ubah
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ubah-jadwal-title"
        >
          <div className="w-full max-w-md space-y-4 rounded-xl border bg-card p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b pb-3">
              <div>
                <h3 id="ubah-jadwal-title" className="text-base font-semibold">
                  Ubah Jadwal
                </h3>
                <p className="text-xs text-muted-foreground">
                  Perbarui film, studio, waktu tayang, atau harga tiket.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isPending}
                className="rounded-md border px-2.5 py-1 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                Tutup
              </button>
            </div>

            <form action={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label
                  htmlFor={`film-${jadwal.id}`}
                  className="block text-xs font-medium text-muted-foreground"
                >
                  Film
                </label>
                <select
                  id={`film-${jadwal.id}`}
                  name="filmId"
                  defaultValue={jadwal.filmId}
                  required
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {films.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.judul} ({f.durasiMenit} mnt)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`studio-${jadwal.id}`}
                  className="block text-xs font-medium text-muted-foreground"
                >
                  Studio
                </label>
                <select
                  id={`studio-${jadwal.id}`}
                  name="studioId"
                  defaultValue={jadwal.studioId}
                  required
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {studios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`mulai-${jadwal.id}`}
                  className="block text-xs font-medium text-muted-foreground"
                >
                  Waktu Tayang (WIB)
                </label>
                <input
                  id={`mulai-${jadwal.id}`}
                  type="datetime-local"
                  name="mulaiWib"
                  defaultValue={toWibInputValue(jadwal.mulai)}
                  required
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`harga-${jadwal.id}`}
                  className="block text-xs font-medium text-muted-foreground"
                >
                  Harga Tiket
                </label>
                <div className="flex items-center overflow-hidden rounded-md border bg-background focus-within:ring-2 focus-within:ring-primary/40">
                  <span className="border-r bg-muted/60 px-3 py-2 text-xs font-medium text-muted-foreground">
                    Rp
                  </span>
                  <input
                    id={`harga-${jadwal.id}`}
                    type="number"
                    name="harga"
                    min={1}
                    defaultValue={jadwal.harga}
                    required
                    className="w-full bg-background px-3 py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              {message && (
                <p
                  className={`rounded-md border px-3 py-2 text-xs ${
                    isError
                      ? "border-red-500/30 bg-red-500/10 text-red-300"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  }`}
                >
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isPending}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium transition hover:bg-muted disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-md bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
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
