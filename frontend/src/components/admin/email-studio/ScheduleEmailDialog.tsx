'use client';

import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { Btn, Field, FIELD, Modal } from './common';

export const adminZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The value of a datetime-local input in the admin's own timezone. */
const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

// dateStyle/timeStyle cannot be combined with timeZoneName (it throws), so the parts are listed.
export const inZone = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });

export function ScheduleEmailDialog({
  open,
  onClose,
  onSchedule,
  busy,
  count,
  current,
}: {
  open: boolean;
  onClose: () => void;
  onSchedule: (isoUtc: string, timezone: string) => void;
  busy: boolean;
  count: number;
  current: string | null;
}) {
  const [value, setValue] = useState('');
  useEffect(() => {
    if (open) setValue(local(current ? new Date(current) : new Date(Date.now() + 3_600_000)));
  }, [open, current]);
  const when = value ? new Date(value) : null;
  const valid = Boolean(when && when.getTime() > Date.now() + 60_000);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={current ? 'Reschedule email' : 'Schedule email'}
      description={`Your timezone: ${adminZone()}. The time is stored in UTC.`}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" busy={busy} disabled={!valid} onClick={() => when && onSchedule(when.toISOString(), adminZone())}>
            <CalendarClock aria-hidden /> Schedule for {count}
          </Btn>
        </>
      }
    >
      <Field label="Send date and time" error={value && !valid ? 'Choose a time in the future.' : undefined}>
        <input type="datetime-local" className={FIELD} min={local(new Date())} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      {valid && when ? <p className="mt-2 text-xs text-ink-3">UTC: {when.toISOString().slice(0, 16).replace('T', ' ')}</p> : null}
    </Modal>
  );
}
