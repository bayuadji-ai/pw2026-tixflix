"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ubahGenre } from "./actions";

export default function FormUbah({ genre }) {
  const [pesan, action, pending] = useActionState(ubahGenre, "");
  return (
    <details>
      <summary className="cursor-pointer py-1.5 underline">Ubah</summary>
      <form action={action} className="mt-2 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={genre.id} />
        <Input
          key={genre.nama}
          aria-label="Nama genre"
          name="nama"
          defaultValue={genre.nama}
          maxLength={50}
          required
          className="w-48"
        />
        <Button disabled={pending}>Simpan</Button>
        {pesan && (
          <p role="alert" className="text-sm text-destructive">
            {pesan}
          </p>
        )}
      </form>
    </details>
  );
}