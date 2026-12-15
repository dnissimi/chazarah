// Search-facing wording shared by the pages that emit <title> / JSON-LD.
// The visible site copy says "Chazarah" and "sugya map"; people also search for
// the brand under other transliterations and for the maps as Gemara / Talmud
// flowcharts or charts, so those words live here, in titles and metadata.
import { resolved, type Lang } from '../i18n/strings';
import { formatRef } from './library';

/** Every Latin spelling people search the brand under. */
export const BRAND_SPELLINGS = ['Chazarah', 'Chazara', 'Hazarah', 'Hazara'];

/** Other spellings of the brand, for schema.org `alternateName`. */
export const BRAND_ALIASES = [
  ...BRAND_SPELLINGS,
  ...BRAND_SPELLINGS.map((s) => `${s} Maps`),
  'חזרה',
  'חזרה מפות לימוד',
];

/** schema.org `keywords` for one map. */
export function mapKeywords(book: string, location: string): string {
  const he = formatRef(book, location, 'he');
  const plain = he.replace(/[״׳"']/g, '');
  const tractate = formatRef(book, '', 'he');
  return [
    formatRef(book, location, 'en'),
    he,
    plain,
    plain.replace(tractate, `${tractate} דף`),
    `מסכת ${tractate}`,
    'Gemara map',
    'Talmud map',
    'daf map',
    'Gemara chart',
    'daf chart',
    'Gemara flowchart',
    'Talmud chart',
    'sugya map',
    'daf summary',
    'Daf Yomi',
    'תרשים זרימה',
    'מפת סוגיא',
    'מפת גמרא',
    'סיכום הדף',
    'דף היומי',
    'דף חזרה',
    'דפי חזרה',
    'ש״ס',
    'שס',
    ...BRAND_SPELLINGS,
  ].join(', ');
}

/** `<title>` of a map or its info page: ref first, then topic, then what it is. */
export function mapSeoTitle(
  corpus: string,
  book: string,
  location: string,
  topic: Record<Lang, string>,
  lang: Lang,
): string {
  const t = resolved(lang);
  const kind = corpus === 'talmud' ? t.seoMapKindTalmud : t.brandSub;
  // Hebrew searchers type "מסכת ערכין דף כו": lead with the full form.
  let ref = formatRef(book, location, lang);
  if (lang === 'he' && corpus === 'talmud') {
    const tractate = formatRef(book, '', 'he');
    ref = `מסכת ${tractate} דף ${ref.slice(tractate.length + 1)}`;
  }
  return `${ref} — ${topic[lang]} | ${kind} · ${t.brand}`;
}
