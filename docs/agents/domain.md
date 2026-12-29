# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root, or
- **`GLOSSARY-MAP.md`** at the repo root if it exists — it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`docs/adr/`** — read ADRs that touch the area you're about to work in. In multi-context repos, also check `src/<context>/docs/adr/` for context-scoped decisions.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The producer skill (`/grill-with-docs`) creates them lazily when terms or decisions actually get resolved.

## File structure

This repo is **single-context**:

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-submissions-as-github-issues.md
│   ├── 0002-url-shape-for-maps.md
│   ├── 0003-astro-cloudflare-stack.md
│   ├── 0004-maps-served-verbatim.md
│   └── 0005-non-commercial-and-attribution.md
└── (source code, when present)
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

Notable Chazarah-specific terms (see `GLOSSARY.md` for full definitions):
**Chazarah**, **Chazarah Map**, **Map Info Page**, **Map Request**, **Map
Feedback**, **Site Recents** vs **Visitor Recents**, **Sugya**, **Daf**,
**Masechet**, **Amud**.

If the concept you need isn't in the glossary yet, that's a signal — either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/grill-with-docs`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0004 (maps served verbatim) — but worth reopening because…_
