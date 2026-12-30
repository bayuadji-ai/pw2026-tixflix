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
      <Button variant="outline" disabled={pending}>
        Hapus
      </Button>
      {pesan && (
        <span role="alert" className="text-destructive">
          {pesan}
        </span>
      )}
    </form>
  );
}
