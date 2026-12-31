"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tambahGenre } from "./actions";

export default function GenreForm() {
  const [pesan, action, pending] = useActionState(tambahGenre, "");
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Nama Genre
        <Input
          name="nama"
          placeholder="Mis. Sci-Fi"
          maxLength={50}
          required
          className="w-60"
        />
      </label>
      <Button disabled={pending}>Tambah</Button>
      {pesan && (
        <p role="alert" className="text-sm text-destructive">
          {pesan}
        </p>
      )}
    </form>
  );
}