'use client';

import { useEffect, useId, useState } from 'react';
import { parseAmount } from '@/lib/tools/zakat';
import { cn } from '@/lib/utils';

/**
 * Numeric text field with a label, hint and inline error. Keeps what the person
 * typed (e.g. "12.") while reporting a parsed number (or NaN for junk) upward.
 * Uses a text input with a decimal keypad so thousands separators are allowed.
 */
export function NumberField({
  label,
  hint,
  value,
  onChange,
  error,
  prefix,
  placeholder = '0',
  className,
  inputId,
}: {
  label: string;
  hint?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  error?: string | null;
  prefix?: string;
  placeholder?: string;
  className?: string;
  inputId?: string;
}) {
  const auto = useId();
  const id = inputId ?? auto;
  const [text, setText] = useState(value == null || Number.isNaN(value) ? '' : String(value));

  // Follow external changes (reset, restored draft) without clobbering in-progress typing.
  useEffect(() => {
    const parsed = parseAmount(text);
    const same = (parsed == null && value == null) || parsed === value || (Number.isNaN(parsed) && Number.isNaN(value));
    if (!same) setText(value == null || Number.isNaN(value) ? '' : String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        {prefix ? (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-xs font-semibold text-ink-muted">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          dir="ltr"
          value={text}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            setText(e.target.value);
            onChange(parseAmount(e.target.value));
          }}
          className={cn(
            'min-h-11 w-full rounded-lg border bg-surface px-3 text-base text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-1 rtl:text-right',
            prefix && 'ps-12',
            error ? 'border-red-600 dark:border-red-400' : 'border-line-strong',
          )}
        />
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs leading-5 text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
