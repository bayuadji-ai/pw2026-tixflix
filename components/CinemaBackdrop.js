export default function CinemaBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="tix-ambient-glow absolute inset-0" />
    </div>
  );
}