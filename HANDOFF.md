# Handoff

Updated 2026-12-26, samurai.

**Doing:** publishing the daily Daf Yomi gemara-map, now in Temurah.

**Done:** Arakhin 2-34 and Temurah 2-6 are published. Temurah 6 ends at 7a:1, where the shiur stopped. As of 2026-12-26 no shiur is up for Temurah 7-34.

**Next:** Temurah 7 starts at 7a:2 (אמר מר משום רבי יוסי ברבי יהודה, receiving the blood), once its shiur is up.

**How (gemara-map-workspace/_tools, gitignored):**
- Write `gemara-map-workspace/temurah-N/spec.py` (see temurah-5) next to `sugya_N.json`.
- `python3 build.py temurah N` builds the page and audits it against the Sefaria text.
- `node render.cjs <map.html> <shotsDir>` checks it in Chrome at phone size; `sheet.py <shotsDir>` joins the screenshots.
- Then follow the chazarah-publish skill.

**Samurai setup:**
- NODE_ENV=production here, so install with `npm ci --include=dev` or vitest is missing.
- No git author is configured; the Temurah 4-6 commits reused the author of the previous commit through GIT_* env vars.
- No WebKit: maps get a Chrome check only. Do any CSS/template change from the MacBook, or install WebKit first.

**Open questions for Doron:** none.

**Settled 2026-12-26 (rule is in the gemara-map skill, "Girsa"):** the source follows the print unless the shiur explicitly calls something a girsa change; his explanations go in the chart. So the print stays at Temurah 2b:11, 2b:12, 3a:2, 3b:4, 3b:6, 3b:8 (sages' names), 6b:7 and 6b:11 (the chart lists five prohibitions and notes that the printed בל תקריבו is not counted).
