"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ubahFilm } from "./actions";

export default function FormUbah({ film, genres }) {
  const [pesan, action, pending] = useActionState(ubahFilm, "");
  const selectedGenreIds = new Set(film.genres.map((g) => g.id));
  const genreKey = film.genres
    .map((g) => g.id)
    .sort((a, b) => a - b)
    .join("-");
  const formKey = `${film.id}-${film.judul}-${film.durasiMenit}-${film.posterUrl}-${film.sinopsis}-${genreKey}`;

  return (
    <details>
      <summary className="cursor-pointer py-1.5 underline">Ubah</summary>
      <form
        action={action}
        className="mt-2 flex w-80 max-w-[80vw] flex-col gap-3 border bg-background p-3"
      >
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
              className="w-full border bg-transparent px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm">Genre (pilih minimal 1)</legend>
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <label
                  key={g.id}
                  className="inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-xs"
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

        <div className="flex items-center gap-3">
          <Button disabled={pending || genres.length === 0}>Simpan</Button>
          {pesan && (
            <p role="alert" className="text-sm text-destructive">
              {pesan}
            </p>
          )}
        </div>
      </form>
    </details>
  );
}