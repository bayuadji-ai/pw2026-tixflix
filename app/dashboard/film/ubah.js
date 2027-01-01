"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ubahFilm } from "./actions";

export default function FormUbah({ film, genres }) {
  const [open, setOpen] = useState(false);
  const [hiddenError, setHiddenError] = useState(false);
  const [pesan, action, pending] = useActionState(async (prev, formData) => {
    setHiddenError(false);
    const res = await ubahFilm(prev, formData);
    if (!res) setOpen(false);
    return res;
  }, "");

  const selectedGenreIds = new Set(film.genres.map((g) => g.id));
  const genreKey = film.genres
    .map((g) => g.id)
    .sort((a, b) => a - b)
    .join("-");
  const formKey = `${film.id}-${film.judul}-${film.durasiMenit}-${film.posterUrl}-${film.sinopsis}-${genreKey}`;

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
          aria-labelledby={`ubah-film-${film.id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !pending) setOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto whitespace-normal rounded-lg border border-white/10 bg-background p-5 text-left shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 id={`ubah-film-${film.id}`} className="text-base font-semibold">
                Ubah Film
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
              <input type="hidden" name="id" value={film.id} />
              <div key={formKey} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-sm">
                  Judul Film
                  <Input
                    name="judul"
                    defaultValue={film.judul}
                    maxLength={150}
                    required
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  Durasi (menit)
                  <Input
                    name="durasiMenit"
                    type="number"
                    min="1"
                    max="600"
                    defaultValue={film.durasiMenit}
                    required
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  URL Poster
                  <Input
                    name="posterUrl"
                    type="text"
                    defaultValue={film.posterUrl}
                    required
                  />
                </label>

                <label className="flex flex-col gap-1 text-sm">
                  Sinopsis
                  <textarea
                    name="sinopsis"
                    rows={3}
                    defaultValue={film.sinopsis}
                    required
                    className="w-full rounded-md border bg-transparent px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </label>

                <fieldset className="flex flex-col gap-2">
                  <legend className="text-sm">Genre (pilih minimal 1)</legend>
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
                      <label
                        key={g.id}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs"
                      >
                        <input
                          type="checkbox"
                          name="genreIds"
                          value={g.id}
                          defaultChecked={selectedGenreIds.has(g.id)}
                          className="accent-primary"
                        />
                        <span>{g.nama}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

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
                <Button disabled={pending || genres.length === 0}>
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