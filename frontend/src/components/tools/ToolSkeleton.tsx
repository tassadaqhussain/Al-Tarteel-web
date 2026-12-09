/** Placeholder while locally saved entries are read (avoids a flash of empty form). */
export function ToolSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className="grid gap-6 lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)]">
      <div className="space-y-4">
        <div className="qp-skeleton h-36 w-full" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="qp-skeleton h-16 w-full" />
        ))}
      </div>
      <div className="qp-skeleton hidden h-96 w-full lg:block" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
