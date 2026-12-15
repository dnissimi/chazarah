// Site-chrome strings. Hebrew is canonical: every key must have a Hebrew value.
// English is partial in v0; `t()` falls back to Hebrew when a key is missing.

export type Lang = 'he' | 'en';

export const LANGS: readonly Lang[] = ['he', 'en'] as const;

export const DEFAULT_LANG: Lang = 'he';

export const LANG_STORAGE_KEY = 'chazarah.lang';

const he = {
  brand: 'חזרה',
  brandSub: 'מפות לימוד',
  seoHomeTitle: 'חזרה — מפות לימוד לגמרא: תרשימי זרימה לסוגיות הדף',
  seoHomeDescription:
    'חזרה היא אתר ללומדי תורה: מפות גמרא ומפות תלמוד — כל דף גמרא כתרשים זרימה צבעוני של הסוגיא, לצד לשון התלמוד ותרגום בעברית בהירה. מפות, תרשימים וסיכומים לדף היומי ולחזרה על התלמוד הבבלי. Chazarah · Chazara · Hazarah · Hazara',
  seoMapKindTalmud: 'תרשים גמרא',
  seoBookSuffix: 'מפות סוגיא ותרשימי גמרא לפי דף',
  seoLibrarySuffix: 'מפות סוגיא לתלמוד הבבלי',
  navHome: 'דף הבית',
  navBrowse: 'הספרייה',
  navRequest: 'בקשת מפה',
  langLabelHe: 'עברית',
  langLabelEn: 'English',
  langGroupLabel: 'שפת האתר',
  sefariaFooter: 'הטקסט והאיזכורים באדיבות ספריא · Sefaria',
  creditsLink: 'קרדיטים ורישיונות',
  copyright: '© 2026 חזרה · Chazarah',
  homeTagline: 'לחזור אל הסוגיא, לראות את המבנה',
  homeIntro:
    'חזרה היא אתר ללומדי תורה. כל מפה מראה סוגיא כתרשים זרימה, לצד הטקסט המקורי ותרגום בעברית בהירה — כדי שהחזרה תחשוף את המבנה.',
  homeHeroKicker: 'לחזור · לראות · לזכור',
  homeDafYomiKicker: 'דף היומי',
  homeDafYomiToday: 'כ״ז באייר תשפ״ו',
  homeDafYomiSub: 'המפה לדף היומי של היום — מגילה כ״ו.',
  homeOpenMapCta: 'פתחו את המפה',
  homeBrowseCta: 'עיינו בספרייה',
  homeRecentlyAddedHeading: 'נוספו לאחרונה',
  homeRecentlyAddedEmpty: 'עוד אין מפות בספרייה. אפשר לבקש אחת.',
  homeColTopic: 'נושא',
  homeColRef: 'מקור',
  homeColUpdated: 'עודכן',
  homeColLangs: 'גרסאות',
  homeRequestBannerTitle: 'חסרה לכם מפה?',
  homeRequestBannerSub: 'אפשר לבקש סוגיא, או תרגום למפה שכבר קיימת.',
  homeRequestBannerCta: 'בקשת מפה',
  notFoundKicker: 'שגיאה 404',
  notFoundTitle: 'הדף לא נמצא',
  notFoundBody:
    'הקישור שאליו הגעתם אינו קיים — אולי הוקלד לא נכון, או שהדף הוסר. אפשר לחזור הביתה ולנסות שוב.',
  notFoundHome: 'חזרה לדף הבית',

  requestTitle: 'בקשת מפה',
  requestIntro:
    'הציעו סוגיא, פרק, או פרשה למפה חדשה. נבדוק את הבקשה ידנית — לא כל בקשה תיענה, ואין מועד יעד.',
  requestRefLabel: 'מסכת / דף',
  requestRefHint: 'אפשר בעברית (״מגילה כו״) או באנגלית (״Megillah 26״).',
  requestRefPlaceholder: 'למשל: מגילה כו',
  requestTargetLangLabel: 'שפת היעד',
  requestTargetLangHe: 'עברית',
  requestTargetLangEn: 'English',
  requestTargetLangYi: 'יידיש',
  requestNoteLabel: 'הערה (לא חובה)',
  requestNotePlaceholder: 'הקשר, סוגיא מסוימת, מה חשוב שייכנס למפה.',
  requestEmailLabel: 'דוא״ל (לא חובה)',
  requestEmailPlaceholder: 'name@example.com',
  requestEmailHint: 'נשלח עדכון כשהמפה מוכנה. לא נשתמש בכתובת לשום דבר אחר.',
  requestSubmitBtn: 'שליחת בקשה',
  requestBackHomeBtn: 'חזרה לדף הבית',
  submitErrorGeneric: 'השליחה נכשלה. נסו שוב.',
  submitErrorRateLimited: 'יותר מדי בקשות. נסו שוב מאוחר יותר.',
  requestRefRequired: 'נא להזין מקור לפני השליחה.',
  requestSuccessKicker: 'נשלח',
  requestSuccessTitle: 'הבקשה התקבלה',
  requestSuccessBody:
    'הבקשה נכנסה לתור הבדיקה הידנית. אם הוספתם דוא״ל, ניצור קשר כשתהיה מפה. אין הבטחה ואין SLA — תודה על הסבלנות.',
  requestSubmitAnother: 'בקשה נוספת',

  feedbackTitle: 'משוב על מפה',
  feedbackIntro:
    'מצאתם טעות, חוסר, או משהו לא ברור במפה? כתבו לנו — נקרא כל פנייה ידנית.',
  feedbackBannerLabel: 'המשוב נוגע למפה:',
  feedbackNodeLabel: 'צומת או ציטוט מסוים (לא חובה)',
  feedbackNodePlaceholder: 'למשל: צומת 3, או ״תנא דבי אליהו״',
  feedbackObservationLabel: 'מה שמתם לב (חובה)',
  feedbackObservationPlaceholder: 'מה לא נכון, חסר, או לא ברור במפה.',
  feedbackObservationRequired: 'נא לכתוב את ההערה לפני השליחה.',
  feedbackEmailHint: 'רק כדי לחזור אליכם על המשוב. לא נשתמש בכתובת לשום דבר אחר.',
  feedbackSubmitBtn: 'שליחת משוב',
  feedbackSuccessTitle: 'המשוב התקבל',
  feedbackSuccessBody:
    'תודה — המשוב נכנס לתור הבדיקה הידנית. אם הוספתם דוא״ל, ניצור קשר אם נצטרך הבהרה.',
  feedbackSubmitAnother: 'משוב נוסף',

  mapInfoSefariaRefLabel: 'מקור בספריא',
  mapInfoVariantsHeading: 'גרסאות זמינות',
  mapInfoOpenVariant: 'פתחו את המפה',
  mapInfoVariantLangHe: 'עברית',
  mapInfoVariantLangEn: 'אנגלית',
  mapInfoVariantLangYi: 'יידיש',
  mapInfoVariantMissingNote: 'הגרסה הזו עדיין לא קיימת',
  mapInfoVariantRequest: 'בקשת תרגום',
  mapInfoAdjacentHeading: 'מפות סמוכות',
  mapInfoAdjacentPrev: 'הקודם',
  mapInfoAdjacentNext: 'הבא',
  mapInfoAdjacentNoMap: 'אין מפה לדף הזה',
  mapInfoAdjacentRequest: 'בקשת הדף',
  mapInfoFeedbackHeading: 'מצאתם טעות או יש לכם הערה?',
  mapInfoFeedbackBody: 'אפשר לשלוח משוב על המפה — נקרא ידנית כל פנייה.',
  mapInfoFeedbackBtn: 'שליחת משוב על המפה',
  mapInfoUpdated: 'עודכן',
  mapInfoEmptyTitle: 'אין עדיין מפה לדף הזה',
  mapInfoEmptyBody:
    'הקישור תקין, אבל עדיין לא נכתבה מפה לסוגיא הזו. אפשר להציע את הדף לבדיקה ידנית — לא כל בקשה תיענה, ואין מועד יעד.',
  mapInfoEmptyRequestBtn: 'בקשת הדף',
  mapInfoEmptyRefLabel: 'הדף המבוקש',

  homeRecentsHeading: 'הקריאות שלכם',

  corpusTalmud: 'תלמוד',
  browseMasechetLabel: 'מסכת',
  browseFilterLabel: 'סינון',
  browseFilterAll: 'הכל',
  browseFilterWith: 'עם מפה',
  browseFilterWithout: 'ללא מפה',
  browseEmptyDaf: 'אין מפה',
  browseOpenMap: 'פתיחה',
  browseRequestThis: 'בקשת הדף',

  libraryTitle: 'הספרייה',
  librarySubtitle: 'כל מה שכבר מופה, וכל מה שעוד אפשר לבקש.',
  libraryDafYomiKicker: 'דף היומי',
  libraryDafYomiLoading: 'בודק את הדף של היום…',
  libraryDafYomiOpenMap: 'פתיחת המפה',
  libraryDafYomiNoMap: 'עוד אין מפה לדף הזה',
  libraryDafYomiRequest: 'בקשת המפה',
  libraryDafYomiBrowseMasechet: 'דפדוף במסכת',
  libraryDafYomiUnavailable: 'הדף היומי לא זמין כרגע — מציגים את ברכות כברירת מחדל.',
  librarySearchLabel: 'חיפוש',
  librarySearchPlaceholder: 'שם מסכת, מקור (״מגילה כו״), או נושא',
  librarySearchGoBtn: 'חיפוש',
  librarySearchEmpty: 'לא נמצאה התאמה — אפשר לבקש מפה.',
  librarySearchTypeToFilter: 'אפשר להקליד שם מסכת, מקור, או נושא לסינון.',
  libraryAvailableHeading: 'המפות שכבר זמינות',
  libraryAvailableEmpty: 'עוד אין מפות בספרייה. אפשר לבקש אחת.',
  librarySwitcherHeading: 'דפדוף לפי סדר',
  librarySwitcherIntro: 'כל מסכתות הבבלי, מסודרות לפי הסדרים. הקליקו על מסכת לראות את הדפים שלה.',
  libraryMapCountOne: 'מפה אחת',
  libraryMapCountMany: '{count} מפות',
  libraryMapCountNone: 'אין מפות עדיין',
  libraryTractateRequest: 'בקשת מפה',
  libraryTodayLabel: 'היום',
  libraryDafShort: 'דף',
} as const;

export type StringKey = keyof typeof he;

const en: Partial<Record<StringKey, string>> = {
  brand: 'Chazarah',
  brandSub: 'Study maps',
  seoHomeTitle: 'Chazarah — Gemara maps: sugya flowcharts for every daf of the Talmud',
  seoHomeDescription:
    'Chazarah (also Chazara, Hazara, Hazarah): free Gemara maps and daf charts. Each daf map is a color-coded flowchart of the sugya, alongside the original Talmud text and a clear English translation. Charts and summaries for Daf Yomi and for review (chazara).',
  seoMapKindTalmud: 'Gemara map',
  seoBookSuffix: 'Gemara maps and charts by daf',
  seoLibrarySuffix: 'Talmud sugya maps and charts by daf',
  navHome: 'Home',
  navBrowse: 'Library',
  navRequest: 'Request a map',
  langLabelHe: 'עברית',
  langLabelEn: 'English',
  langGroupLabel: 'Site language',
  sefariaFooter: 'Text and references via Sefaria',
  creditsLink: 'Credits & licenses',
  copyright: '© 2026 Chazarah · חזרה',
  homeTagline: 'Come back to the sugya, see the structure',
  homeIntro:
    'Chazarah (also spelled Chazara) is for Torah learners. Each map renders a sugya as a flowchart alongside the original text and a clear translation — so that review reveals structure.',
  homeHeroKicker: 'review · see · remember',
  homeDafYomiKicker: 'Daf Yomi',
  homeDafYomiToday: 'May 27, 2026',
  homeDafYomiSub: 'The map for today’s daf — Megillah 26.',
  homeOpenMapCta: 'Open map',
  homeBrowseCta: 'Browse the library',
  homeRecentlyAddedHeading: 'Recently added',
  homeRecentlyAddedEmpty: 'No maps in the library yet. You can request one.',
  homeColTopic: 'Topic',
  homeColRef: 'Reference',
  homeColUpdated: 'Updated',
  homeColLangs: 'Variants',
  homeRequestBannerTitle: 'Missing a map?',
  homeRequestBannerSub: 'Request a new sugya, or a translation of an existing map.',
  homeRequestBannerCta: 'Request a map',
  notFoundKicker: 'Error 404',
  notFoundTitle: 'Page not found',
  notFoundBody:
    "That link doesn't go anywhere — maybe a typo, or the page was removed. Head back home and try again.",
  notFoundHome: 'Back to home',

  requestTitle: 'Request a map',
  requestIntro:
    "Propose a sugya, perek, or parsha for a new map. We review every request manually — not all requests get fulfilled, and there's no SLA.",
  requestRefLabel: 'Masechet / Daf',
  requestRefHint: 'Hebrew ("מגילה כו") or Latin ("Megillah 26") both work.',
  requestRefPlaceholder: 'e.g. Megillah 26',
  requestTargetLangLabel: 'Target language',
  requestTargetLangHe: 'Hebrew',
  requestTargetLangEn: 'English',
  requestTargetLangYi: 'Yiddish',
  requestNoteLabel: 'Note (optional)',
  requestNotePlaceholder: "Context, a specific sugya, what's important to include.",
  requestEmailLabel: 'Email (optional)',
  requestEmailPlaceholder: 'name@example.com',
  requestEmailHint: "We'll let you know when the map is ready. No other use.",
  requestSubmitBtn: 'Submit request',
  requestBackHomeBtn: 'Back to home',
  submitErrorGeneric: 'Submission failed. Please try again.',
  submitErrorRateLimited: 'Too many requests. Please try again later.',
  requestRefRequired: 'Please enter a reference before submitting.',
  requestSuccessKicker: 'Submitted',
  requestSuccessTitle: 'Request received',
  requestSuccessBody:
    "Your request has joined the manual review queue. If you added an email, we'll be in touch when a map is ready. There's no SLA — thank you for your patience.",
  requestSubmitAnother: 'Submit another',

  feedbackTitle: 'Map feedback',
  feedbackIntro:
    'Found a mistake, a gap, or something unclear in the map? Tell us — every submission is read manually.',
  feedbackBannerLabel: 'Feedback about the map:',
  feedbackNodeLabel: 'Specific node or quote (optional)',
  feedbackNodePlaceholder: 'e.g. node 3, or a quoted line',
  feedbackObservationLabel: 'Your observation (required)',
  feedbackObservationPlaceholder: "What's wrong, missing, or unclear in the map.",
  feedbackObservationRequired: 'Please write your observation before submitting.',
  feedbackEmailHint: "Only to follow up on this feedback. No other use.",
  feedbackSubmitBtn: 'Send feedback',
  feedbackSuccessTitle: 'Feedback received',
  feedbackSuccessBody:
    "Thank you — your feedback has joined the manual review queue. If you added an email, we'll reach out if we need clarification.",
  feedbackSubmitAnother: 'Send more feedback',

  mapInfoSefariaRefLabel: 'Sefaria reference',
  mapInfoVariantsHeading: 'Available variants',
  mapInfoOpenVariant: 'Open map',
  mapInfoVariantLangHe: 'Hebrew',
  mapInfoVariantLangEn: 'English',
  mapInfoVariantLangYi: 'Yiddish',
  mapInfoVariantMissingNote: 'This variant does not exist yet',
  mapInfoVariantRequest: 'Request translation',
  mapInfoAdjacentHeading: 'Adjacent maps',
  mapInfoAdjacentPrev: 'Previous',
  mapInfoAdjacentNext: 'Next',
  mapInfoAdjacentNoMap: 'No map for this daf',
  mapInfoAdjacentRequest: 'Request this daf',
  mapInfoFeedbackHeading: 'Found a mistake or have a note?',
  mapInfoFeedbackBody: 'Send feedback on this map — every submission is read manually.',
  mapInfoFeedbackBtn: 'Submit feedback on this map',
  mapInfoUpdated: 'Updated',
  mapInfoEmptyTitle: 'No map for this daf yet',
  mapInfoEmptyBody:
    "The link is valid, but no map has been written for this passage yet. You can request it for manual review — not every request gets fulfilled, and there's no SLA.",
  mapInfoEmptyRequestBtn: 'Request this daf',
  mapInfoEmptyRefLabel: 'Requested daf',

  homeRecentsHeading: 'Your recent maps',

  corpusTalmud: 'Talmud',
  browseMasechetLabel: 'Masechet',
  browseFilterLabel: 'Filter',
  browseFilterAll: 'All',
  browseFilterWith: 'Has map',
  browseFilterWithout: 'No map',
  browseEmptyDaf: 'No map yet',
  browseOpenMap: 'Open',
  browseRequestThis: 'Request this daf',

  libraryTitle: 'The Library',
  librarySubtitle: "Everything that's already mapped, and everything still to request.",
  libraryDafYomiKicker: 'Daf Yomi',
  libraryDafYomiLoading: "Looking up today's daf…",
  libraryDafYomiOpenMap: 'Open map',
  libraryDafYomiNoMap: "No map for today's daf yet",
  libraryDafYomiRequest: 'Request this map',
  libraryDafYomiBrowseMasechet: 'Browse the masechet',
  libraryDafYomiUnavailable: 'Daf Yomi unavailable right now — showing Berakhot as a default.',
  librarySearchLabel: 'Search',
  librarySearchPlaceholder: 'Masechet name, ref ("Megillah 26"), or topic',
  librarySearchGoBtn: 'Go',
  librarySearchEmpty: 'No match — you can request a map.',
  librarySearchTypeToFilter: 'Type a masechet name, ref, or topic to filter.',
  libraryAvailableHeading: 'Available maps',
  libraryAvailableEmpty: 'No maps in the library yet. You can request one.',
  librarySwitcherHeading: 'Browse by Seder',
  librarySwitcherIntro: 'Every Bavli tractate, grouped by Seder. Click a tractate to see its dapim.',
  libraryMapCountOne: '1 map',
  libraryMapCountMany: '{count} maps',
  libraryMapCountNone: 'No maps yet',
  libraryTractateRequest: 'Request',
  libraryTodayLabel: 'Today',
  libraryDafShort: 'daf',
};

export const strings: { he: Record<StringKey, string>; en: Partial<Record<StringKey, string>> } = {
  he,
  en,
};

export function t(lang: Lang, key: StringKey): string {
  return strings[lang][key] ?? he[key];
}

/**
 * A fully-resolved string table for a language: English values where present,
 * Hebrew as the fallback for any key `strings.en` doesn't define. Pages render
 * server-side from this (`const t = resolved(lang)`) so every `t.key` is a real
 * string in the page's own language — no client-side swap, no `undefined`.
 */
export function resolved(lang: Lang): Record<StringKey, string> {
  return lang === 'en' ? { ...he, ...en } : he;
}

export const DIR: Record<Lang, 'rtl' | 'ltr'> = {
  he: 'rtl',
  en: 'ltr',
};
