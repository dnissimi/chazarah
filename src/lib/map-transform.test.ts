import { describe, expect, it } from 'vitest';
import { addChartOutlines, nodeLabels, stripOtherLang, stripSubtitleSource } from './map-transform';

const CHART = `<div class="chart">
  <button class="lang-toggle" type="button"></button>
  <div class="mermaid-target"></div>
  <script type="text/plain" class="src-he">graph TD
  classDef mishnah fill:#fde68a;
  M1(["① משנה: &quot;שירה&quot;"]):::mishnah
  Q1{"② קושיא:<br/>למה?"}:::question
  M1 -->|תירוץ| Q1
  click M1 "#sugya-1"</script>
  <script type="text/plain" class="src-en">graph TD
  M1(["① Mishnah"]):::mishnah
  Q1{"② Question"}:::question
  M1 -->|answer| Q1</script>
  <script type="text/plain" class="src-ar">graph TD
  M1(["① אָמַר"]):::mishnah</script>
</div>`;

describe('stripOtherLang', () => {
  const page = `<h2><span data-when="he">נושא</span><span data-when="en">Topic <span class="x">nested</span></span></h2>
<div class="trans" data-when="he">תרגום</div>
<div class="trans" data-when="en">Davidson <div>inner</div> text</div>
${CHART}`;

  it('keeps Hebrew and drops English on a he page', () => {
    const out = stripOtherLang(page, 'he');
    expect(out).toContain('נושא');
    expect(out).toContain('תרגום');
    expect(out).not.toContain('data-when="en"');
    expect(out).not.toContain('Davidson');
    expect(out).not.toContain('class="src-en"');
    expect(out).toContain('class="src-he"');
    expect(out).toContain('class="src-ar"');
  });

  it('keeps English and drops Hebrew on an en page', () => {
    const out = stripOtherLang(page, 'en');
    expect(out).toContain('Topic <span class="x">nested</span>');
    expect(out).toContain('Davidson <div>inner</div> text');
    expect(out).not.toContain('data-when="he"');
    expect(out).not.toContain('class="src-he"');
    expect(out).toContain('class="src-ar"');
  });
});

describe('nodeLabels / addChartOutlines', () => {
  it('reads node labels, not edge labels or click targets', () => {
    const he = CHART.match(/class="src-he">([\s\S]*?)<\/script>/)![1];
    expect(nodeLabels(he)).toEqual(['① משנה: "שירה"', '② קושיא: למה?']);
  });

  it('fills the target from the page language source', () => {
    const out = addChartOutlines(CHART, 'en');
    expect(out).toContain('<div class="mermaid-target"><ol class="chart-outline"><li>① Mishnah</li><li>② Question</li></ol></div>');
  });

  it('falls back to src-he when the page language source is gone', () => {
    const out = addChartOutlines(stripOtherLang(CHART, 'he'), 'he');
    expect(out).toContain('<li>① משנה: &quot;שירה&quot;</li>');
  });
});

describe('stripSubtitleSource', () => {
  it('drops the Sefaria credit segments and keeps the refs', () => {
    const html = `<div class="subtitle"><span data-when="he">ערכין כ״ו · Arakhin 26 · מקור: ספריא (William Davidson)</span><span data-when="en">Megillah 25b · six sugyot · Source: Sefaria · William Davidson Edition · expanded to sugya boundaries</span></div><p>Sefaria · x</p>`;
    const out = stripSubtitleSource(html);
    expect(out).toContain('<span data-when="he">ערכין כ״ו · Arakhin 26</span>');
    expect(out).toContain('<span data-when="en">Megillah 25b · six sugyot · expanded to sugya boundaries</span>');
    expect(out).toContain('<p>Sefaria · x</p>');
  });
});
