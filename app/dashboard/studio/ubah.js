"use client";

import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ubahStudio } from "./actions";
import Fields from "./fields";

export default function FormUbah({ studio }) {
  const dialog = useRef(null);
  const [pesan, action, pending] = useActionState(async (prev, formData) => {
    const error = await ubahStudio(prev, formData);
    if (!error) dialog.current.close();
    return error;
  }, "");

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current.showModal()}
        className="rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-sky-400/20"
      >
        Ubah
      </button>
      <dialog
        ref={dialog}
        aria-label={`Ubah ${studio.nama}`}
        className="m-auto w-[90vw] max-w-sm whitespace-normal rounded-xl border bg-card p-6 text-foreground backdrop:bg-black/70"
      >
        <form action={action} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Ubah {studio.nama}</h2>
          <input type="hidden" name="id" value={studio.id} />
          <Fields studio={studio} />
          {pesan && (
            <p role="alert" className="text-sm text-destructive">
              {pesan}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => dialog.current.close()}
            >
              Batal
            </Button>
            <Button disabled={pending}>Simpan</Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
