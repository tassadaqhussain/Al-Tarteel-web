# Responsive audit

Every public route (85, including 404) was measured at: 320, 360, 375, 390, 414, 430, 600, 768, 820, 900, 1024, 1280, 1366, 1440, 1536, 1920, 2560px, and landscape 844×390 and 932×430.

The site sets `overflow-x: clip` on `html` and `body`, which makes a naive overflow check always pass. The measurement disables that first.

**Result: no page-level horizontal overflow at any size.**

Overlap findings:

- Ask AI button over the Reading goal **Continue** button: fixed.
- Email slide-in over forms and calculators: fixed.
- Audio player with bottom navigation: player sits above the navigation; no change needed.
- Ask AI with the Zakat and Inheritance action bars: clear after the fix.

Not tested: physical devices, iOS Safari dynamic toolbars, on-screen keyboard behavior.
