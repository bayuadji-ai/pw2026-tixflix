"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { hapusStudio } from "./actions";

export default function TombolHapus({ id, nama }) {
  const [pesan, action, pending] = useActionState(hapusStudio, "");
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Hapus ${nama}?`)) e.preventDefault();
      }}
      className="inline-flex items-center gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/20"
      >
        Hapus
      </button>
      {pesan && (
        <span role="alert" className="text-destructive">
          {pesan}
        </span>
      )}
    </form>
  );
}
