/** Hanging lantern over the hero photograph. */
export function Lantern({ className }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 80 190" className={className} fill="none">
      <path d="M40 0v52" stroke="#8a6a2f" strokeWidth="2" />
      <circle cx="40" cy="112" r="56" fill="#ffd47a" opacity="0.18" />
      <path d="M40 46l7 14c10 4 16 12 18 20H15c2-8 8-16 18-20Z" fill="#a9823b" />
      <path d="M17 80h46l-7 66H24Z" fill="#ffdf95" stroke="#8a6a2f" strokeWidth="3" />
      <path d="M28 81l4 64M40 81v64M52 81l-4 64M20 104h40M22 124h36" stroke="#8a6a2f" strokeWidth="1.6" />
      <path d="M24 146h32l-6 12H30Zm10 12h12l-6 18Z" fill="#a9823b" />
    </svg>
  );
}
