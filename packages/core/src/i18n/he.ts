/**
 * Hebrew strings — the default language, and the reference pack.
 *
 * `Strings` in `./index.ts` is derived from this object, so every key added
 * here becomes a compile error in `en.ts` until it is translated. Hebrew stays
 * the fallback: an install that sets no language must keep behaving exactly as
 * it did before English existed.
 *
 * The `disclaimer*` keys are load-bearing and are rendered unconditionally by
 * the panel. They are not configurable and must not be made configurable:
 * see PLAN.md §2.4, where the UI-rendered disclaimer is the only control that
 * reaches ordinary installers.
 */
export const HE = {
  // ---- Launcher & panel chrome ----------------------------------------
  launcherLabel: 'פתיחת תפריט נגישות',
  launcherLabelClose: 'סגירת תפריט נגישות',
  panelTitle: 'תפריט נגישות',
  close: 'סגירה',
  reset: 'איפוס כל ההגדרות',
  resetDone: 'כל ההגדרות אופסו.',
  on: 'פועל',
  off: 'כבוי',
  decrease: 'הקטנה',
  increase: 'הגדלה',

  // ---- Text ------------------------------------------------------------
  textSize: 'גודל טקסט',
  textSizeDesc: 'הגדלת הטקסט באתר בארבע רמות',
  lineHeight: 'מרווח שורות',
  letterSpacing: 'מרווח אותיות',
  wordSpacing: 'מרווח מילים',
  readableFont: 'גופן קריא',
  readableFontDesc: 'החלפת הגופן באתר בגופן ברור וקריא',
  // Note: there is deliberately no "dyslexia font" toggle. The fonts marketed
  // for this (OpenDyslexic and similar) have no Hebrew glyph coverage, so on a
  // Hebrew site the control would change nothing while appearing to help.
  // Shipping it would be a capability claim the product does not deliver —
  // see PLAN.md §2.1. `readableFont` plus the spacing controls are the honest,
  // evidence-backed version of the same intent.
  textAlign: 'יישור טקסט לימין',
  textAlignDesc: 'ביטול יישור דו-צדדי, שעלול להקשות על הקריאה',

  // ---- Colour ----------------------------------------------------------
  contrast: 'ניגודיות',
  contrastHigh: 'ניגודיות גבוהה',
  contrastInvert: 'צבעים הפוכים',
  contrastMono: 'גווני אפור',
  saturation: 'רוויית צבע',
  saturationLow: 'רוויה מופחתת',
  saturationHigh: 'רוויה מוגברת',
  highlightLinks: 'הדגשת קישורים',
  highlightLinksDesc: 'סימון כל הקישורים בקו תחתון ובמסגרת',
  hideImages: 'הסתרת תמונות',

  // ---- Motion & focus --------------------------------------------------
  stopMotion: 'עצירת אנימציות',
  stopMotionDesc: 'עצירת אנימציות והשהיית וידאו ושמע',
  focusOutline: 'הדגשת מיקוד מקלדת',
  focusOutlineDesc: 'מסגרת בולטת סביב הרכיב שנמצא במיקוד',
  bigCursor: 'סמן עכבר גדול',
  readingGuide: 'סרגל קריאה',
  readingGuideDesc: 'פס אופקי שעוקב אחר העכבר והמיקוד ומסייע במעקב אחר השורה',

  // ---- Navigation ------------------------------------------------------
  navHeadings: 'רשימת כותרות',
  navLandmarks: 'רשימת אזורים',
  navLinks: 'רשימת קישורים',
  navEmpty: 'לא נמצאו פריטים בעמוד זה',
  navHint: 'בחירת פריט תדלג אליו בעמוד',
  navCountHeadings: (n: number) => `${n === 1 ? 'כותרת אחת' : `${n} כותרות`} בעמוד`,
  navCountLandmarks: (n: number) => `${n === 1 ? 'אזור אחד' : `${n} אזורים`} בעמוד`,
  navCountLinks: (n: number) => `${n === 1 ? 'קישור אחד' : `${n} קישורים`} בעמוד`,
  navJumped: (name: string) => `מעבר אל ${name}`,
  landmarkNames: {
    banner: 'כותרת עליונה',
    navigation: 'ניווט',
    main: 'תוכן ראשי',
    complementary: 'תוכן משלים',
    contentinfo: 'כותרת תחתונה',
    search: 'חיפוש',
    form: 'טופס',
    region: 'אזור',
  } as Record<string, string>,

  // ---- Site accessibility info (Israeli requirements) ------------------
  statementLink: 'הצהרת הנגישות של האתר',
  coordinator: 'רכז נגישות',
  coordinatorPhone: 'טלפון',
  coordinatorEmail: 'דוא״ל',
  infoMissing:
    'פרטי הצהרת הנגישות ורכז הנגישות לא הוגדרו באתר הזה. הדין הישראלי מחייב אתרים רבים לפרסם הצהרת נגישות ולמנות רכז נגישות.',

  // ---- Disclaimer — mandatory, not configurable ------------------------
  // Tightened deliberately. The two load-bearing claims are kept verbatim —
  // no conformance guarantee, and not a substitute for accessing the site
  // itself. The former enumeration (statement, coordinator, surveyor) moved to
  // the website, where there is room for it: a disclaimer nobody finishes
  // reading protects nobody, and length was costing more than it bought.
  // One sentence, rendered as `<strong>{short}</strong> {long}` — the split is
  // only about where the emphasis falls, not two separate statements.
  disclaimerShort: 'כלי זה מתאים תצוגה בלבד',
  disclaimerLong:
    'ואינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.',

  // ---- Attribution -----------------------------------------------------
  /** Sits before the product name, outside the link. */
  byPrefix: 'תוסף',
  /** The connective tissue between the two links. */
  byMiddle: 'נבנה בהתנדבות על ידי',
  newTab: 'נפתח בכרטיסייה חדשה',

  // ---- Announcements ---------------------------------------------------
  /**
   * Spoken when a feature throws. Deliberately blames nothing and asks for
   * nothing — the visitor cannot fix it, and only needs to know the control did
   * not take effect so they are not left waiting for a change that never comes.
   */
  featureFailed: (label: string) => `${label}: לא ניתן להחיל את ההגדרה`,
  announceOn: (label: string) => `${label}: פועל`,
  announceOff: (label: string) => `${label}: כבוי`,
  announceLevel: (label: string, level: string) => `${label}: ${level}`,
  /** Position within a stepper, read after the level name: "גדול, 2 מתוך 4". */
  stepOf: (n: number, max: number) => `${n} מתוך ${max}`,
  levelOff: 'רגיל',
  // Every level above 0 ENLARGES — 1.15×, 1.3×, 1.5×, 1.75×. Level 1 was
  // labelled "קטן", so pressing "+" from the default announced "גודל טקסט —
  // קטן" while the text visibly grew. For the one control a screen-reader user
  // cannot see, the announcement contradicting the effect is the whole failure.
  levelNames: ['רגיל', 'מוגדל', 'גדול', 'גדול מאוד', 'הגדול ביותר'] as const,
  spacingNames: ['רגיל', 'מוגדל', 'רחב'] as const,

  // ---- Panel structure (design-system.md §7 and §11) -------------------
  // Tab names: the former section-chip strings, kept short on purpose so five
  // of them share one row on a phone.
  tabText: 'טקסט',
  tabColor: 'צבע',
  tabMotion: 'תנועה',
  tabNav: 'ניווט',
  tabInfo: 'באתר',
  layer: 'השכבה שלך',
  changes: (n: number) => (n ? (n > 1 ? `${n} שינויים` : 'שינוי אחד') : 'אין שינויים'),
  layerEmpty: 'כאן יופיעו השינויים שנבחרו, ואפשר להסיר כל אחד מהם.',
  remove: (name: string) => `הסרה: ${name}`,
  more: (n: number) => `עוד ${n}`,
  fewer: 'פחות',
  tabsLabel: 'קבוצות הגדרות',
  hideButton: 'הסתרת הכפתור',
  hiddenToast: 'הכפתור הוסתר עד סוף הביקור.',
  undo: 'ביטול',
  shownAgain: 'הכפתור מוצג שוב.',
  undoReset: 'ביטול האיפוס',
  resetUndone: 'האיפוס בוטל.',
} as const;
