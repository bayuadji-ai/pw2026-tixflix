"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ubahStudio } from "./actions";

export default function FormUbah({ studio }) {
  const [pesan, action, pending] = useActionState(ubahStudio, "");
  return (
    <details>
      <summary className="cursor-pointer underline">Ubah</summary>
      <form action={action} className="mt-2 flex flex-wrap gap-2">
        <input type="hidden" name="id" value={studio.id} />
        <Input
          aria-label="Nama"
          name="nama"
          defaultValue={studio.nama}
          required
          className="w-40"
        />
        <Input
          aria-label="Jumlah baris"
          name="jumlahBaris"
          type="number"
          min="1"
          max="10"
          defaultValue={studio.jumlahBaris}
          required
          className="w-20"
        />
        <Input
          aria-label="Kursi per baris"
          name="kursiPerBaris"
          type="number"
          min="1"
          max="12"
          defaultValue={studio.kursiPerBaris}
          required
          className="w-20"
        />
        <Button disabled={pending}>Simpan</Button>
        {pesan && (
          <p role="alert" className="text-destructive">
            {pesan}
          </p>
        )}
      </form>
    </details>
  );
}
