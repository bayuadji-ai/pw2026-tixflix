"use client";

import { useActionState } from "react";
import { hapusGenre } from "./actions";

export default function TombolHapus({ id, nama }) {
  const [pesan, action, pending] = useActionState(hapusGenre, "");
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Hapus genre ${nama}?`)) e.preventDefault();
      }}
      className="inline-flex flex-col items-end gap-1"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20 disabled:opacity-50"
      >
        {pending ? "Menghapus..." : "Hapus"}
      </button>
      {pesan && (
        <span role="alert" className="text-right text-xs text-destructive">
          {pesan}
        </span>
      )}
    </form>
  );
}