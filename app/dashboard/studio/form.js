"use client";

import { useActionState } from "react";
import { tambahStudio } from "./actions.js";

export default function StudioForm() {
  const [pesan, action, pending] = useActionState(tambahStudio, "");
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col">
        Nama
        <input name="nama" required className="rounded border p-2" />
      </label>
      <label className="flex flex-col">
        Baris
        <input
          name="jumlahBaris"
          type="number"
          min="1"
          max="10"
          required
          className="rounded border p-2"
        />
      </label>
      <label className="flex flex-col">
        Kursi per baris
        <input
          name="kursiPerBaris"
          type="number"
          min="1"
          max="12"
          required
          className="rounded border p-2"
        />
      </label>
      <button
        disabled={pending}
        className="rounded bg-foreground p-2 text-background"
      >
        Tambah
      </button>
      {pesan && (
        <p role="alert" className="text-red-600">
          {pesan}
        </p>
      )}
    </form>
  );
}
