"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tambahFilm } from "./actions";

export default function FilmForm({ genres }) {
  const [pesan, action, pending] = useActionState(tambahFilm, "");

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Judul Film
          <Input
            name="judul"
            placeholder="Mis. Interstellar"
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
            placeholder="Mis. 120"
            required
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        URL Poster
        <Input
          name="posterUrl"
          type="text"
          placeholder="https://... atau /poster/film.jpg"
          required
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Sinopsis
        <textarea
          name="sinopsis"
          rows={3}
          placeholder="Ringkasan cerita film..."
          required
          className="w-full border bg-transparent px-3 py-2 text-sm focus:border-primary focus:outline-none"
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm">Genre (pilih minimal 1)</legend>
        {genres.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada genre. Tambahkan dulu di menu Genre.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {genres.map((g) => (
              <label
                key={g.id}
                className="inline-flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-sm"
              >
                <input
                  type="checkbox"
                  name="genreIds"
                  value={g.id}
                  className="accent-primary"
                />
                <span>{g.nama}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <div className="flex items-center gap-3">
        <Button disabled={pending || genres.length === 0}>Tambah Film</Button>
        {pesan && (
          <p role="alert" className="text-sm text-destructive">
            {pesan}
          </p>
        )}
      </div>
    </form>
  );
}