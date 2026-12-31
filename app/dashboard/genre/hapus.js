"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { hapusGenre } from "./actions";

export default function TombolHapus({ id, nama }) {
  const [pesan, action, pending] = useActionState(hapusGenre, "");
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Hapus genre ${nama}?`)) e.preventDefault();
      }}
      className="inline-flex items-center gap-2"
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