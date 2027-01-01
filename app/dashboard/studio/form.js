"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { tambahStudio } from "./actions";
import Fields from "./fields";

export default function StudioForm() {
  const [pesan, action, pending] = useActionState(tambahStudio, "");
  return (
    <form action={action} className="rounded-xl border bg-card p-5">
      <h2 className="mb-4 font-semibold">Tambah studio</h2>
      <div className="grid items-end gap-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <Fields />
        <Button disabled={pending}>
          {pending ? "Menyimpan..." : "Tambah"}
        </Button>
      </div>
      {pesan && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {pesan}
        </p>
      )}
    </form>
  );
}
