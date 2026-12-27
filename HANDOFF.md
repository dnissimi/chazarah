# Handoff

Updated 2026-12-28, samurai.

**Doing:** publishing the daily Daf Yomi gemara-map, now in Temurah.

**Done:** Arakhin 2-34 and Temurah 2-8 are published. Temurah 8 covers 8a:1-9a:1 (it finishes the line בוצינא טב מקרא), where the shiur stopped.

**Next:** Temurah 9 starts at 9a:2 (the Mishnah ממירין מן הצאן על הבקר). Its shiur and transcript were already up on 2026-12-28.

**How (gemara-map-workspace/_tools, gitignored):**
- Write `gemara-map-workspace/temurah-N/spec.py` (see temurah-7) next to `sugya_N.json`.
- `python3 build.py temurah N` builds the page and audits it against the Sefaria text.
- `node render.cjs <map.html> <shotsDir>` checks it in Chrome at phone size; `sheet.py <shotsDir>` joins the screenshots.
- Then follow the chazarah-publish skill.

**Samurai setup:**
- NODE_ENV=production here, so install with `npm ci --include=dev` or vitest is missing.
- No git author is configured; the Temurah 4-7 commits reused the author of the previous commit through GIT_* env vars.
- No WebKit: maps get a Chrome check only. Do any CSS/template change from the MacBook, or install WebKit first.

**Open questions for Doron:** none.

**Settled 2026-12-26 (rule is in the gemara-map skill, "Girsa"):** the source follows the print unless the shiur explicitly calls something a girsa change; his explanations go in the chart. So the print stays at Temurah 2b:11, 2b:12, 3a:2, 3b:4, 3b:6, 3b:8 (sages' names), 6b:7 and 6b:11 (the chart lists five prohibitions and notes that the printed בל תקריבו is not counted).
