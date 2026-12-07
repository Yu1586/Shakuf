# התקנת שקוף

שקוף הוא תוסף נגישות חינמי בקוד פתוח (Apache 2.0) לאתרים בעברית. המבקרים בוחרים לעצמם שינויים בתצוגה: גודל טקסט, ניגודיות, עצירת אנימציות וניווט לפי כותרות.

**מגבלה:** שקוף משנה רק את התצוגה, ורק אצל המבקרים שבוחרים בכך. הוא לא הופך אתר לנגיש ולא מבטיח עמידה בתקן. לפי נציבות שוויון זכויות לאנשים עם מוגבלות, סרגל נגישות לא פוטר אתר מהחובה לעמוד בדרישות התקנות והתקן: https://shakuf.yuvalrahamim.com/law/

- מדריך ההתקנה, עם מחולל תג: https://shakuf.yuvalrahamim.com/setup/
- כל ההגדרות, ה־API, ‏CSP ואירוח עצמי: https://shakuf.yuvalrahamim.com/setup/reference/
- English version of this file: https://shakuf.yuvalrahamim.com/setup.en.md

## התג

מדביקים פעם אחת, לפני `</body>`, בתבנית שנטענת בכל עמוד:

```html
<script src="https://cdn.jsdelivr.net/npm/@shakuf-widget/widget" defer></script>
```

אין הרשמה ואין מפתח רישוי, והתוסף עצמו לא שולח בקשות רשת. הקובץ נטען מ־jsDelivr. הכתובת בלי מספר גרסה טוענת את הגרסה האחרונה, היום 0.4.2.

## מאפיינים

כל המאפיינים רשות, ונכתבים על אותו תג. מוסיפים רק ערכים אמיתיים של האתר, ולא ערכי דוגמה. ערך לא תקין נדחה עם אזהרה ב־Console שמתחילה ב־`[shakuf]`.

| מאפיין | ברירת מחדל | תיאור |
|---|---|---|
| `data-statement-url` | אין | קישור להצהרת הנגישות של האתר: כתובת מלאה או נתיב באתר |
| `data-coordinator-name` | אין | שם רכז הנגישות |
| `data-coordinator-phone` | אין | טלפון רכז הנגישות |
| `data-coordinator-email` | אין | דוא״ל רכז הנגישות |
| `data-position` | `bottom-right` | גם `bottom-left`, `top-right`, `top-left`, ו־`bottom-start`, `bottom-end`, `top-start`, `top-end` שהולכים לפי כיוון הקריאה |
| `data-offset` | `20` | מרחק הכפתור משולי המסך בפיקסלים, 0 עד 200 |
| `data-accent` | `#0B5FFF` | צבע בכתיב hex של 3 או 6 ספרות. מגרסה 0.5: ברירת המחדל `#007C80`, והצבע מותאם לניגודיות בתוך התפריט |
| `data-theme` | `auto` | מגרסה 0.5: `light`, `dark` או `auto`. גרסה 0.4.2 לא קוראת אותו |
| `data-lang` | לפי `<html lang>` | `he` או `en` |
| `data-hidden` | אין | הכפתור מתחיל מוסתר; `data-hidden="false"` משאיר אותו גלוי |
| `data-mount` | `body` | סלקטור CSS של האלמנט שהתוסף נטען לתוכו, לאפליקציות שמסמנות `inert` על הילדים של `body` |
| `data-inline` | אין | מגרסה 0.5: סלקטור CSS של אלמנט שבתוכו התפריט מוצג, פתוח תמיד ובלי כפתור בפינה. אם האלמנט לא נמצא, חוזרים לכפתור הרגיל. `open()` מעביר את המיקוד לתפריט ו־`close()` לא עושה דבר |
| `data-motion-exclude` | אין | סלקטור CSS של אלמנטים, כולל הצאצאים, שעצירת האנימציות לא נוגעת בהם |

כשאין בתג אף אחד מארבעת פרטי הנגישות, התפריט מציג הודעה שהפרטים לא הוגדרו.

## לפי פלטפורמה

**WordPress:** לוח הבקרה, עיצוב, עורך קובצי ערכת עיצוב. בוחרים `footer.php`, מדביקים את התג לפני `</body>` ושומרים. עדיף ערכת בת (child theme), כי עדכון של התבנית מוחק את השינוי. דרך בלי עריכת קוד: תוסף WordPress מהסוג Insert Headers and Footers.

**Wix:** בלוח הבקרה, Settings ואז Custom Code. ב־Add Custom Code מדביקים את התג, בוחרים All pages ובמיקום Body - end. אחר כך Apply ו־Publish. הקוד רץ באתר המפורסם בלבד, לא בעורך.

**Shopify:** Online Store ואז Themes. בתפריט Actions של התבנית הפעילה בוחרים Edit code, פותחים את `theme.liquid`, מדביקים את התג לפני `</body>` ושומרים.

**Webflow:** Project settings ואז Custom code. בשדה Before `</body>` tag של Footer code מדביקים את התג, שומרים ומפרסמים.

**React:** משאירים את התג ב־`index.html` הראשי, או מתקינים מ־npm (`npm install @shakuf-widget/widget`) וקוראים ל־`mount()` פעם אחת לכל האפליקציה, עם `unmount()` בניקוי. `mount()` מקבל את אותן הגדרות בכתיב camelCase, למשל `statementUrl` ו־`coordinatorEmail`. ב־Next.js App Router: `next/script` עם `strategy="afterInteractive"` בתוך `app/layout.tsx`.

**HTML:** מדביקים את התג לפני `</body>` בכל עמוד, או בתבנית המשותפת.

## בדיקה

1. פותחים את האתר המפורסם בחלון פרטי.
2. הכפתור מופיע בפינה, ובלי `data-position` הוא למטה מימין.
3. פותחים את התפריט ובודקים את הקישור להצהרה ואת פרטי הרכז.
4. ב־Console של הדפדפן, אזהרה שמתחילה ב־`[shakuf]` מסבירה הגדרה שנדחתה.

## Content-Security-Policy

`script-src` צריך להתיר את `https://cdn.jsdelivr.net` (או `'self'` באירוח עצמי), ו־`style-src` צריך `'unsafe-inline'`, כי התוסף יוצר רכיבי `<style>` בלי nonce. `img-src` צריך `data:` בשביל סמן העכבר הגדול. `connect-src` לא נדרש.
