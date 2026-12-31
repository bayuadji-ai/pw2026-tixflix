import { Film } from "lucide-react";

export default function CinemaLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat halaman"
      className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center bg-transparent"
    >
      <div className="tix-heartbeat-fade flex origin-center flex-col items-center gap-3">
        <Film className="size-10 text-accent" strokeWidth={1.6} />
        <p className="font-heading text-base font-extrabold uppercase tracking-[0.26em] text-foreground">
          Tix<span className="text-accent">Flix</span>
        </p>
      </div>
    </div>
  );
}