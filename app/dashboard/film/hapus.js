"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { hapusFilm } from "./actions";

export default function TombolHapus({ id, judul }) {
  const [pesan, action, pending] = useActionState(hapusFilm, "");
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Hapus film ${judul}?`)) e.preventDefault();
      }}
      className="inline-flex flex-col items-start gap-1"
    >
      <input type="hidden" name="id" value={id} />
      <Button variant="outline" disabled={pending}>
        Hapus
      </Button>
      {pesan && (
        <span role="alert" className="text-sm text-destructive">
          {pesan}
        </span>
      )}
    </form>
  );
}