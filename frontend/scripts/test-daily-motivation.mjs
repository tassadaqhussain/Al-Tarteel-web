/**
 * Automatic Daily Motivation rotation and admin overrides.
 * Run: npm run test:daily-motivation
 */
import assert from 'node:assert/strict';
import { addDays, pickDailyEntry } from '../src/lib/daily-motivation/rotation.ts';

const pool = ['a', 'b', 'c', 'd', 'db:1'].map((key) => ({ key, text: key }));
const auto = { enabled: true, pinnedKey: null, pinnedUntil: null };
const keyOn = (date, config = auto) => pickDailyEntry(pool, date, config).entry.key;

// Same day is stable; every day moves one step, across month and year ends.
assert.equal(keyOn('2026-12-10'), keyOn('2026-12-10'));
let date = '2026-12-28';
for (let i = 0; i < 70; i += 1) {
  const next = addDays(date, 1);
  const step = pool.findIndex((e) => e.key === keyOn(date)) + 1;
  assert.equal(keyOn(next), pool[step % pool.length].key, `${date} → ${next}`);
  date = next;
}
assert.equal(addDays('2026-12-31', 1), '2027-01-01');

// Pin: applies through its last day, then rotation resumes.
const pinned = { enabled: true, pinnedKey: 'db:1', pinnedUntil: '2026-12-11' };
assert.equal(keyOn('2026-12-11', pinned), 'db:1');
assert.equal(keyOn('2026-12-12', pinned), keyOn('2026-12-12'));
assert.equal(keyOn('2030-01-01', { ...pinned, pinnedUntil: null }), 'db:1');
// A pin that is no longer available is ignored.
assert.equal(keyOn('2026-12-11', { ...pinned, pinnedKey: 'db:99' }), keyOn('2026-12-11'));

// Hidden by an admin.
assert.equal(pickDailyEntry(pool, '2026-12-10', { ...pinned, enabled: false }), null);

console.log('daily-motivation rotation: ok');
