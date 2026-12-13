// Build-time transforms the map wrapper applies to each verbatim map file before
// serving it at /map/<corpus>/<book>/<location>/<lang>. The files under
// public/maps stay byte-for-byte; only the served page changes.
//
// 1. stripOtherLang: a map file carries both languages and hides the inactive
//    one with CSS ([data-when]). Each served page is one language, so the other
//    language's elements and chart-label source are removed, giving search
//    engines a single-language page. The template's JS reads labels from
//    `.src-<pageLang>` (falling back to .src-he) and has no in-page switch.
// 2. addChartOutlines: chart boxes are drawn client-side by Mermaid into an
//    empty .mermaid-target. Pre-filling it with a plain list of the chart's node
//    labels lets crawlers that do not run JS read them; Mermaid's render replaces
//    it (target.innerHTML = svg), and `.js .chart-outline` hides it for people.
// 3. stripSubtitleSource: older map files end the header subtitle with a
//    "Source: Sefaria (William Davidson)" credit. The site credits Sefaria in
//    the page footer and on the Credits page, so the header repeat is dropped.

export type PageLang = 'he' | 'en';

/** Remove every <div>/<span> marked data-when="<other>" and the other
    language's chart source script. */
export function stripOtherLang(html: string, keep: PageLang): string {
  const drop = keep === 'he' ? 'en' : 'he';
  html = html.replace(
    new RegExp(`<script\\b[^>]*\\bclass="src-${drop}"[^>]*>[\\s\\S]*?<\\/script>[ \\t]*\\n?`, 'g'),
    '',
  );
  const open = new RegExp(`<(div|span)\\b[^>]*\\bdata-when="${drop}"[^>]*>`, 'g');
  let out = '';
  let from = 0;
  let m: RegExpExecArray | null;
  while ((m = open.exec(html))) {
    const tag = m[1];
    const tagRe = new RegExp(`<(\\/?)${tag}\\b[^>]*>`, 'g');
    tagRe.lastIndex = m.index + m[0].length;
    let depth = 1;
    let end = -1;
    let t: RegExpExecArray | null;
    while ((t = tagRe.exec(html))) {
      if (t[1]) {
        if (--depth === 0) { end = tagRe.lastIndex; break; }
      } else if (!t[0].endsWith('/>')) {
        depth++;
      }
    }
    if (end < 0) throw new Error(`unbalanced <${tag} data-when="${drop}"> at ${m.index}`);
    out += html.slice(from, m.index);
    from = end;
    open.lastIndex = end;
  }
  return out + html.slice(from);
}

const NODE_RE = /(?:^|[\s;])([A-Za-z][\w]*)\s*(?:\(\[|\[\(|\(\(|\[\[|\{\{|\[|\(|\{)\s*"([^"]*)"/gm;

function decode(s: string): string {
  return s
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/#quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Node labels of a Mermaid graph, in order of first definition. */
export function nodeLabels(graph: string): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  let m: RegExpExecArray | null;
  NODE_RE.lastIndex = 0;
  while ((m = NODE_RE.exec(graph))) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    const label = decode(m[2]);
    if (label) labels.push(label);
  }
  return labels;
}

/** Fill each empty .mermaid-target with an <ol> of its chart's labels, taken
    from the next `.src-<lang>` (else .src-he) script before the next target. */
export function addChartOutlines(html: string, lang: PageLang): string {
  const TARGET = '<div class="mermaid-target"></div>';
  const parts = html.split(TARGET);
  if (parts.length === 1) return html;
  let out = parts[0];
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i];
    const pick = (l: string) =>
      seg.match(new RegExp(`<script\\b[^>]*\\bclass="src-${l}"[^>]*>([\\s\\S]*?)<\\/script>`));
    const src = pick(lang) ?? pick('he');
    const labels = src ? nodeLabels(src[1]) : [];
    const list = labels.length
      ? `<ol class="chart-outline">${labels.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ol>`
      : '';
    out += `<div class="mermaid-target">${list}</div>` + seg;
  }
  return out;
}

/** Head snippet: mark JS-capable pages and hide the outline there. */
export const chartOutlineHead = `<script>document.documentElement.classList.add('js')</script>
<style>.chart-outline{margin:0;padding-inline-start:1.5em;line-height:1.6}.js .chart-outline{display:none}</style>`;

const SOURCE_SEG = /ספריא|Sefaria|Davidson/;

/** Drop the " · "-separated subtitle segments that credit Sefaria/Davidson. */
export function stripSubtitleSource(html: string): string {
  return html.replace(/(<div class="subtitle">)([\s\S]*?)(<\/div>)/, (_m, open, body, close) =>
    open +
    body.replace(/(<span data-when="(?:he|en)">)([\s\S]*?)(<\/span>)/g, (_s: string, a: string, text: string, b: string) =>
      a + text.split(' · ').filter((seg) => !SOURCE_SEG.test(seg)).join(' · ') + b,
    ) +
    close,
  );
}
