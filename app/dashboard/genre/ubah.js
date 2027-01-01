"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ubahGenre } from "./actions";

export default function FormUbah({ genre }) {
  const [open, setOpen] = useState(false);
  const [hiddenError, setHiddenError] = useState(false);
  const [pesan, action, pending] = useActionState(async (prev, formData) => {
    setHiddenError(false);
    const res = await ubahGenre(prev, formData);
    if (!res) setOpen(false);
    return res;
  }, "");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setHiddenError(true);
          setOpen(true);
        }}
        className="cursor-pointer rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-400/20"
      >
        Ubah
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`ubah-genre-${genre.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !pending) setOpen(false);
          }}
        >
          <div className="w-full max-w-sm whitespace-normal rounded-lg border border-white/10 bg-background p-5 text-left shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 id={`ubah-genre-${genre.id}`} className="text-base font-semibold">
                Ubah Genre
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="cursor-pointer rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-white/10"
              >
                Tutup
              </button>
            </div>

            <form action={action} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={genre.id} />
              <label className="flex flex-col gap-1 text-sm">
                Nama Genre
                <Input
                  key={genre.nama}
                  aria-label="Nama genre"
                  name="nama"
                  defaultValue={genre.nama}
                  maxLength={50}
                  required
                />
              </label>

              {pesan && !hiddenError && (
                <p role="alert" className="text-sm text-destructive">
                  {pesan}
                </p>
              )}

              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={pending}
                  className="cursor-pointer rounded-md border border-white/10 px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-white/5"
                >
                  Batal
                </button>
                <Button disabled={pending}>
                  {pending ? "Menyimpan..." : "Simpan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}