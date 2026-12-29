/** Centred section heading: small arch, serif title between two gold rules, one line of text. */
export function SectionTitle({ id, title, sub }: { id: string; title: string; sub?: string }) {
  const rule = 'h-px w-8 bg-gradient-to-r from-transparent to-[rgb(var(--c-gold))] sm:w-20';
  return (
    <div className="mb-6 text-center">
      <svg aria-hidden focusable="false" viewBox="0 0 48 20" className="mx-auto h-5 w-12 text-[rgb(var(--c-gold))]" fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M2 18h9c2 0 3-6 8-9 3-2 5-4 5-7 0 3 2 5 5 7 5 3 6 9 8 9h9" />
      </svg>
      <div className="flex items-center justify-center gap-3">
        <span aria-hidden className={rule} />
        <h2 id={id} className="qp-heading font-serif text-2xl font-bold sm:text-[2rem]">{title}</h2>
        <span aria-hidden className={`${rule} rotate-180`} />
      </div>
      {sub ? <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-ink-2 sm:text-base">{sub}</p> : null}
    </div>
  );
}
