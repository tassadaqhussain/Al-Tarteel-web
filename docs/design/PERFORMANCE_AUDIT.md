# Performance audit (lab)

Production build served locally, headless Chrome, 390px viewport, 4× CPU slowdown, 150 ms latency and 9 Mbps emulated, cache cleared, median of 3 runs.

| Page | LCP | CLS |
|---|---|---|
| `/` | 364 ms | 0.002 |
| `/surahs` | 320 ms | 0.029 |
| `/al-fatihah` | 312 ms | 0.001 |
| `/al-baqarah` | 308 ms | 0.001 |
| `/al-kahf` | 328 ms | 0.001 |
| `/ya-sin` | 368 ms | 0.001 |
| `/al-ikhlas` | 312 ms | 0.001 |
| `/search` | 292 ms | 0.07 |

All measured pages are inside the LCP ≤ 2.5 s and CLS ≤ 0.1 targets, so no performance changes were made.

**Read these as relative, lab-only numbers.** The server was on the same machine with a warm data cache, so real LCP will be higher by network distance and server time. INP was not measured (it needs real interactions, ideally field data). No real-user data was collected. Check Search Console / CrUX for field values.
