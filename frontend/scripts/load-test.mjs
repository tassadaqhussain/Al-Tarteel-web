/**
 * Gentle closed-loop load test for cacheable public GET pages (no external tools needed).
 * Env: LOAD_BASE_URL (default http://localhost:3107), LOAD_STAGES="5:60,10:60,20:60" (concurrency:seconds),
 *      LOAD_THINK_MS (default 500), LOAD_PATHS (comma list), LOAD_ABORT_ERR (default 0.02), LOAD_ABORT_P95_MS (default 6000)
 * Hard caps: 100 concurrent users, 10 minutes total. Aborts early when the error rate or p95 exceeds the limits.
 * Only run against systems you are authorised to test.
 */
const base = (process.env.LOAD_BASE_URL || 'http://localhost:3107').replace(/\/$/, '');
const stages = (process.env.LOAD_STAGES || '5:60,10:60,20:60').split(',').map((s) => s.split(':').map(Number));
const think = Number(process.env.LOAD_THINK_MS ?? 500);
const paths = (process.env.LOAD_PATHS || '/,/ya-sin,/al-mulk,/al-kahf,/ur/ya-sin,/surahs,/al-baqarah/255,/juz/1,/articles').split(',');
const maxErr = Number(process.env.LOAD_ABORT_ERR ?? 0.02);
const maxP95 = Number(process.env.LOAD_ABORT_P95_MS ?? 6000);
if (stages.some(([c]) => c > 100) || stages.reduce((a, [, s]) => a + s, 0) > 600) throw new Error('exceeds hard caps (100 users / 10 min)');
const pct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };

const report = [];
let aborted = null;
for (const [users, seconds] of stages) {
  const lat = [], perPath = {}, codes = {}, cache = {};
  let bytes = 0, errors = 0, stop = false;
  const end = Date.now() + seconds * 1000;
  const worker = async (id) => {
    let i = id;
    while (!stop && Date.now() < end) {
      const path = paths[i++ % paths.length];
      const t0 = performance.now();
      try {
        const res = await fetch(base + path, { redirect: 'follow', headers: { 'User-Agent': 'QuranPilot-loadtest/1.0 (owner-authorised)', 'Accept-Encoding': 'gzip' }, signal: AbortSignal.timeout(20000) });
        const body = await res.arrayBuffer();
        const ms = performance.now() - t0;
        bytes += body.byteLength; lat.push(ms);
        (perPath[path] ??= []).push(ms);
        codes[res.status] = (codes[res.status] ?? 0) + 1;
        const c = res.headers.get('x-nextjs-cache') || res.headers.get('x-cache') || res.headers.get('cf-cache-status') || 'n/a';
        cache[c] = (cache[c] ?? 0) + 1;
        if (res.status >= 500 || res.status === 429) errors++;
      } catch { errors++; codes.fail = (codes.fail ?? 0) + 1; lat.push(20000); }
      await new Promise((r) => setTimeout(r, think));
      const n = lat.length;
      if (n >= 30 && (errors / n > maxErr || pct(lat, 0.95) > maxP95)) { stop = true; aborted = `${users} users: err=${(errors / n * 100).toFixed(1)}% p95=${Math.round(pct(lat, 0.95))}ms`; }
    }
  };
  await Promise.all(Array.from({ length: users }, (_, i) => worker(i)));
  const n = lat.length;
  const row = { users, seconds, requests: n, rps: +(n / seconds).toFixed(1), errors, errPct: +(errors / Math.max(1, n) * 100).toFixed(2),
    p50: Math.round(pct(lat, 0.5)), p95: Math.round(pct(lat, 0.95)), p99: Math.round(pct(lat, 0.99)), max: Math.round(Math.max(0, ...lat)),
    MBps: +(bytes / 1e6 / seconds).toFixed(2), codes, cache,
    slowestPaths: Object.entries(perPath).map(([p, a]) => [p, Math.round(pct(a, 0.95))]).sort((a, b) => b[1] - a[1]).slice(0, 3) };
  report.push(row);
  console.log(JSON.stringify(row));
  if (aborted) { console.log('ABORTED early:', aborted); break; }
  await new Promise((r) => setTimeout(r, 5000)); // cool-down between stages
}
console.log(aborted ? `Stopped: ${aborted}` : 'Completed all stages within limits.');
