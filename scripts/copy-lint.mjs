#!/usr/bin/env node
/**
 * Copy lint for the site, the widget strings and the repo's public docs.
 * Runs inside `npm run build:site` and fails the build on an error.
 *
 * Errors (the build fails):
 *   gershayim-quote   ״ used as a quotation mark. ״ is fine only between two
 *                     Hebrew letters (ת״י, דוא״ל, תשע״ג). Use ” ” or " ".
 *   emdash-he         an em dash in Hebrew text. Use a comma, colon or full stop.
 *   first-person      "אנחנו", "שלנו", "אני" and the like, or English we/our/us.
 *                     The project speaks impersonally (round-2 answer 13).
 *   compliance-claim  a compliance, certification or legal-protection term that
 *                     is not negated in its clause and not inside quotation
 *                     marks (constraint H1).
 *   panel-term        legal or standards vocabulary in the widget's string
 *                     packs, outside the disclaimer keys.
 *
 * Warnings (reported, never fail): generic masculine forms, filler words,
 * "click" verbs. History (old changelog entries) keeps its wording.
 *
 * Exceptions live in scripts/copy-lint-allow.json. Each entry names the file,
 * the rule, an exact snippet of the offending line, and a reason. Entries are
 * matched by snippet, not by line number, so edits elsewhere do not break them.
 * An entry that no longer matches anything is reported, so the list stays
 * honest.
 *
 * Code is not copy: <pre>, <code>, Markdown code fences and `inline code` are
 * skipped, as are HTML comments, <style> and non-JSON-LD <script>.
 *
 * Usage:
 *   node scripts/copy-lint.mjs              lint the repo, exit 1 on any error
 *   node scripts/copy-lint.mjs --warnings   also list every warning
 *   node scripts/copy-lint.mjs --self-test  run the fixtures in scripts/copy-lint-fixtures/
 *   node scripts/copy-lint.mjs --counts     one line per rule (for reports)
 *
 * No dependencies.
 */
import { readFileSync, readdirSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEB = 'א-ת';
const NB = `(?<![${HEB}])`;
const NA = `(?![${HEB}])`;
const PFX = '(?:[ובלמהשכ]{0,3})';
const word = (alts, pfx = PFX) => new RegExp(`${NB}${pfx}(?:${alts})${NA}`, 'gu');

// ---- Rules ---------------------------------------------------------------

const FIRST_PERSON_HE = word(
  'אנחנו|אנו|שלנו|משלנו|לנו|אותנו|אצלנו|איננו|עלינו|אלינו|בחרנו|בדקנו|כתבנו|בנינו|נשמח|נשתדל|שבשליטתנו|באפשרותנו|אני|שלי|אותי|עליי|אליי',
  '(?:[וש]{0,2})',
);
const FIRST_PERSON_EN = /\b(?:we|our|ours|us|we're|we've|We|Our|Ours|We're|We've)\b/gu;

// Affirmative claims that H1 bans. A hit is an error unless a negation word
// sits earlier in the same clause, or the hit is inside quotation marks.
const CLAIM_HE = new RegExp(
  `${NB}${PFX}(?:` +
    [
      'עומד(?:ת|ים|ות)? ב(?:תקן|ת״י|דרישות)',
      'עמידה (?:מלאה )?ב(?:תקן|ת״י|דרישות)',
      'כשיר(?:ה)? לתקן',
      'הופ(?:ך|כת|כים|כות) (?:את )?(?:ה)?אתר(?:ים)? ל(?:נגיש|תואם)',
      'מנגיש(?:ה|ים|ות)? (?:את )?(?:ה)?אתר(?:ים)?',
      'תוא(?:ם|מת|מים|מות) (?:את |ל)?(?:ה)?(?:תקן|ת״י|דרישות)',
      '(?:יהיה|תהיה|יהיו|יהיה) (?:מלא )?נגיש(?:ה|ים|ות)?',
      'נגיש(?:ות)? ב[-־]?100%',
      'נגישות (?:מלאה|אוטומטית)',
      'תאימות מלאה',
      'הגנה מ(?:פני )?תביעות',
      'מוגנ?(?:ים)? מתביעות',
      'חסינות משפטית',
      'מאושר(?:ת)? על ידי הנציבות',
      'תו תקן',
      'AI שמתקן',
      'פוטר(?:ת)? (?:את )?(?:ה)?אתר',
    ].join('|') +
    `)${NA}`,
  'gu',
);
const CLAIM_EN =
  /\b(?:complian(?:t|ce)|conform(?:s|ance|ant)?|certified|protect(?:s|ed)? (?:\w+ ){0,3}(?:from )?lawsuits?|(?:mak(?:e|es|ing)|renders?) (?:\w+ ){0,3}(?:accessible|compliant)|will be (?:fully )?accessible|fully accessible|100% accessible|exempts?)\b/giu;
const NEG_HE = new RegExp(`${NB}(?:[וש]?)(?:לא|אינו|אינה|אינם|אינן|אין|בלי|ללא|אסור|אל)${NA}|${NB}[בל]?אי[-־]`, 'u');
const NEG_EN = /\b(?:not|no|never|nor|without|cannot|can't|doesn't|don't|isn't|won't)\b/iu;

// Legal/standards words that have no place in the panel, except in the
// disclaimer it must always show.
const PANEL_TERMS = new RegExp(
  `${NB}${PFX}(?:תקן|תקנה|תקנות|ת״י|עמידה|עומד|חוק|דין|הדין|תביעה|תביעות|תובענה)${NA}|5568|WCAG|\\b(?:law|legal|complian\\w*|conform\\w*|standard|lawsuit\\w*)\\b`,
  'giu',
);
const PANEL_ALLOW_KEYS = new Set(['disclaimerShort', 'disclaimerLong', 'statementLink']);

const WARN = {
  'generic-masc': word('מבקר|בעל האתר|בעליו|משתמש|גולש|המתקין'),
  filler: word(
    'בדיוק|באמת|פשוט|ממש|לגמרי|בקלות|בקליק|בשניות|חשוב לציין|יש לציין|לסיכום|בסופו של דבר|לעשות שימוש|כמו גם|על מנת|אנא|בבקשה|לחצו כאן|קראו עוד|חכם|חדשני|מושלם|עוצמתי',
    '(?:[ובלהש]{0,2})',
  ),
  click: word('לחיצה|בלחיצה|בלחיצת|ללחוץ|לחצו|הקליקו'),
};

// ---- Files ---------------------------------------------------------------

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function targets(root) {
  // The site's own scripts put Hebrew on pages too (copy buttons, the demo's
  // pause label, the tag builder's result lines). shakuf.js is the built
  // widget, linted through its sources below.
  const site = walk(join(root, 'site')).filter((f) => /\.(html|md)$|llms\.txt$/.test(f) || /[\\/]site[\\/](app|home|setup|accent)\.js$/.test(f));
  const extra = [
    'README.md',
    'DISCLAIMER.md',
    'packages/core/src/i18n/he.ts',
    'packages/core/src/i18n/en.ts',
    'packages/core/src/ui/panel.ts',
    'packages/core/src/nav/outline.ts',
  ].map((f) => join(root, f)).filter((f) => existsSync(f));
  return site.concat(extra);
}

// ---- Preparation: blank what is not copy, keep offsets and line numbers ---

const blank = (m) => m.replace(/[^\n]/g, ' ');

function prepHtml(src) {
  src = src.replace(/<!--[\s\S]*?-->/g, blank);
  src = src.replace(/<style[\s\S]*?<\/style>/g, blank);
  src = src.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, blank);
  for (const re of [/<pre[\s\S]*?<\/pre>/g, /<code[\s\S]*?<\/code>/g]) src = src.replace(re, blank);
  // Tags themselves are not copy, but attribute values (alt, aria-label,
  // content) are, so keep the values and blank the rest of the tag.
  src = src.replace(/<[^>]+>/g, (tag) => {
    let out = '';
    let last = 0;
    for (const m of tag.matchAll(/(\b(?:alt|title|aria-label|content|placeholder|data-copy|aria-description)=)("[^"]*"|'[^']*')/g)) {
      out += blank(tag.slice(last, m.index + m[1].length + 1)) + m[2].slice(1, -1) + ' ';
      last = m.index + m[0].length;
    }
    return out + blank(tag.slice(last));
  });
  return src;
}

function prepMd(src) {
  src = src.replace(/<!--[\s\S]*?-->/g, blank);
  src = src.replace(/^(```|~~~)[\s\S]*?^\1[^\n]*$/gm, blank);
  src = src.replace(/`[^`\n]*`/g, blank);
  src = src.replace(/\]\([^)\s]*\)/g, blank); // link targets
  return src;
}

function prepTs(src) {
  src = src.replace(/\/\*[\s\S]*?\*\//g, blank);
  src = src.replace(/(^|[^:'"`])\/\/.*$/gm, (m, p) => p + ' '.repeat(m.length - p.length));
  const out = blank(src).split('');
  for (const m of src.matchAll(/'([^'\n]*)'|`([^`]*)`|"([^"\n]*)"/g)) {
    for (let i = m.index + 1; i < m.index + m[0].length - 1; i++) out[i] = src[i];
  }
  // Template-literal placeholders are code.
  return out.join('').replace(/\$\{[^}]*\}/g, blank);
}

function keyAt(raw, line) {
  const ls = raw.split('\n');
  for (let i = line - 1; i >= 0; i--) {
    const m = ls[i].match(/^\s+(\w+):/);
    if (m) return m[1];
  }
  return '';
}

// ---- Checks --------------------------------------------------------------

function clauseBefore(src, i) {
  const start = Math.max(0, i - 120);
  const before = src.slice(start, i);
  const cut = Math.max(before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf(';'), before.lastIndexOf('\n'));
  let clause = cut >= 0 ? before.slice(cut + 1) : before;
  // A negation excuses only its own clause. A comma, a word with the
  // conjunction ו־, "and", "but" or "אבל" starts a new one, so "בלי חשבון,
  // והאתר עומד בתקן", "לא דורש הרשמה והופך את האתר לנגיש" and "No lawsuits,
  // guaranteed compliance" all fail. The window starts at the conjunction
  // itself, so "…לנגיש, ולא מבטיח עמידה" keeps its "ולא".
  let last = -1;
  for (const m of clause.matchAll(/,|(?<![א-ת])(?=ו[א-ת])|\b(?=and\b|but\b)|(?<![א-ת])(?=אבל(?![א-ת]))/gu)) last = m.index + m[0].length;
  if (last >= 0) clause = clause.slice(last);
  return clause;
}

// A claim word whose own text starts with the conjunction ו־ ("והופך") opens a
// new clause, so no negation before it applies.
const startsWithVav = (s) => s.startsWith('ו');

// "not compliant, certified or protected from lawsuits": a list whose first
// item was excused by a negation stays excused when its items are joined only
// by commas or "or"/"או" (not by "and"/ו־, which start a new clause).
const LIST_SEP = /^(?:\s*,)?\s*(?:(?:or|או)\s+)?$/u;

// A question asks; it does not claim ("האם הנציבות נותנת תו תקן לאתרים?").
function isQuestion(src, i) {
  const m = src.slice(i, i + 160).match(/[.!?;\n]/);
  return !!m && m[0] === '?';
}

function insideQuotes(src, i, isMd) {
  const lineStart = src.lastIndexOf('\n', i - 1) + 1;
  const before = src.slice(lineStart, i);
  const curly = (before.match(/[”“„]/g) || []).length;
  if (curly % 2 === 1) return true;
  if (isMd || /״/.test(before)) {
    const straight = (before.match(/"/g) || []).length;
    if (straight % 2 === 1) return true;
  }
  return false;
}

export function lintText(raw, rel) {
  raw = raw.replace(/\r/g, '');
  const isHtml = rel.endsWith('.html');
  const isMd = rel.endsWith('.md') || rel.endsWith('.txt');
  const isTs = rel.endsWith('.ts');
  const isPack = /i18n\/(he|en)\.ts$/.test(rel);
  const src = isHtml ? prepHtml(raw) : isMd ? prepMd(raw) : prepTs(raw);
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
  const lineOf = (i) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= i) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
  const rawLines = raw.split('\n');
  const hits = [];
  const push = (level, rule, i, match, extra = '') =>
    hits.push({ level, rule, file: rel, line: lineOf(i), match: match + extra, text: rawLines[lineOf(i) - 1].trim() });

  for (const m of src.matchAll(/״/gu)) {
    const p = src[m.index - 1] || '', n = src[m.index + 1] || '';
    if (!(/[א-ת]/.test(p) && /[א-ת]/.test(n))) push('error', 'gershayim-quote', m.index, '״');
  }
  for (const m of src.matchAll(/—/gu)) {
    const ls = src.lastIndexOf('\n', m.index - 1) + 1;
    const le = src.indexOf('\n', m.index);
    const around = src.slice(Math.max(ls, m.index - 60), Math.min(le < 0 ? src.length : le, m.index + 60));
    // In the widget's TS files a dash between two placeholders still reaches
    // Hebrew listeners at run time, so every em dash in a string counts there.
    if (/[א-ת]/.test(around) || (isTs && !rel.endsWith('i18n/en.ts'))) push('error', 'emdash-he', m.index, '—');
  }
  // An en dash or a spaced hyphen standing in for a dash between Hebrew words.
  for (const m of src.matchAll(/(?<=[א-ת]\s)[–-](?=\s[א-ת])|(?<=[א-ת])\s?–\s?(?=[א-ת])/gu)) push('error', 'emdash-he', m.index, m[0].trim());
  for (const re of [FIRST_PERSON_HE, FIRST_PERSON_EN]) for (const m of src.matchAll(re)) push('error', 'first-person', m.index, m[0]);
  for (const [re, neg] of [[CLAIM_HE, NEG_HE], [CLAIM_EN, NEG_EN]]) {
    let excusedEnd = -1;
    for (const m of src.matchAll(re)) {
      const listed = excusedEnd >= 0 && LIST_SEP.test(src.slice(excusedEnd, m.index));
      if (listed || (!startsWithVav(m[0]) && neg.test(clauseBefore(src, m.index)))) { excusedEnd = m.index + m[0].length; continue; }
      excusedEnd = -1;
      if (isQuestion(src, m.index + m[0].length)) continue;
      if (insideQuotes(src, m.index, isMd)) continue;
      push('error', 'compliance-claim', m.index, m[0]);
    }
  }
  if (isPack) {
    for (const m of src.matchAll(PANEL_TERMS)) {
      const key = keyAt(raw, lineOf(m.index));
      if (!PANEL_ALLOW_KEYS.has(key)) push('error', 'panel-term', m.index, m[0], ` (key ${key})`);
    }
  }
  if (!isTs || isPack) for (const [rule, re] of Object.entries(WARN)) for (const m of src.matchAll(re)) push('warning', rule, m.index, m[0]);
  return hits;
}

function loadAllow(root) {
  const p = join(root, 'scripts/copy-lint-allow.json');
  if (!existsSync(p)) return [];
  return JSON.parse(readFileSync(p, 'utf8')).map((e) => ({ ...e, used: 0 }));
}

function applyAllow(hits, allow) {
  for (const h of hits) {
    if (h.level !== 'error') continue;
    const e = allow.find((a) => a.file === h.file && a.rule === h.rule && h.text.includes(a.snippet));
    if (e) { h.level = 'allowed'; h.reason = e.reason; e.used++; }
  }
}

function run(root) {
  const allow = loadAllow(root);
  let hits = [];
  const files = targets(root);
  // An empty run would pass silently; make it loud instead.
  if (files.length < 10) { console.error(`copy-lint: only ${files.length} file(s) found under ${root}; refusing to pass.`); process.exit(1); }
  for (const f of files) {
    const rel = relative(root, f).split(sep).join('/');
    hits = hits.concat(lintText(readFileSync(f, 'utf8'), rel));
  }
  hits = hits.concat(lawFacts(root));
  applyAllow(hits, allow);
  return { hits, allow };
}

// /law/ states the three Commission facts from _partials/law-facts.html as
// questions and answers, and its FAQPage JSON-LD repeats every answer. Both
// copies must stay word for word, so they cannot drift from the source.
function lawFacts(root) {
  const lawRel = 'site/law/index.html';
  const law = join(root, lawRel), part = join(root, 'site/_partials/law-facts.html');
  if (!existsSync(law) || !existsSync(part)) return [];
  const flat = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const html = readFileSync(law, 'utf8').replace(/\r/g, '');
  const facts = [...readFileSync(part, 'utf8').matchAll(/<li><span>([\s\S]*?)<\/span>/g)].map((m) => flat(m[1]));
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const paras = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => flat(m[1]));
  const visible = flat(body);
  const answers = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const walkLd = (n) => {
      if (Array.isArray(n)) return n.forEach(walkLd);
      if (!n || typeof n !== 'object') return;
      if (n['@type'] === 'Answer' && typeof n.text === 'string') answers.push(n.text);
      Object.values(n).forEach(walkLd);
    };
    try { walkLd(JSON.parse(m[1])); } catch { /* a broken block is the build's problem */ }
  }
  const out = [];
  const hit = (match) => out.push({ level: 'error', rule: 'law-facts', file: lawRel, line: 1, match, text: match });
  if (facts.length !== 3) hit(`expected 3 facts in _partials/law-facts.html, found ${facts.length}`);
  for (const f of facts) {
    if (!paras.includes(`לא. ${f}`)) hit(`visible answer "לא. ${f}" missing or changed`);
    // No FAQPage while /law/ is a draft (noindex, Phase 8); checked again once it is restored.
    if (answers.length && !answers.includes(`לא. ${f}`)) hit(`FAQPage answer "לא. ${f}" missing or changed`);
  }
  for (const a of answers) if (!visible.includes(a)) hit(`FAQPage answer not on the page word for word: "${a.slice(0, 60)}…"`);
  return out;
}

function selfTest() {
  const dir = join(ROOT, 'scripts/copy-lint-fixtures');
  const cases = JSON.parse(readFileSync(join(dir, 'expect.json'), 'utf8'));
  let failed = 0;
  for (const c of cases) {
    const raw = readFileSync(join(dir, c.file), 'utf8');
    const got = lintText(raw, c.as || c.file)
      .filter((h) => h.level === 'error')
      .map((h) => `${h.rule}:${h.line}`)
      .sort();
    const want = [...c.errors].sort();
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) {
      failed++;
      console.error(`copy-lint self-test FAILED for ${c.file}\n  expected ${JSON.stringify(want)}\n  got      ${JSON.stringify(got)}`);
    }
  }
  if (failed) process.exit(1);
  console.log(`copy-lint self-test: ${cases.length} fixture(s) passed.`);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) return selfTest();
  const { hits, allow } = run(ROOT);
  const errors = hits.filter((h) => h.level === 'error');
  const warnings = hits.filter((h) => h.level === 'warning');
  const allowed = hits.filter((h) => h.level === 'allowed');
  if (args.includes('--counts')) {
    const by = {};
    for (const h of hits) by[`${h.level}\t${h.rule}`] = (by[`${h.level}\t${h.rule}`] || 0) + 1;
    for (const k of Object.keys(by).sort()) console.log(`${k}\t${by[k]}`);
    return;
  }
  if (args.includes('--warnings')) for (const h of warnings) console.log(`warning ${h.rule} ${h.file}:${h.line} ${h.match} | ${h.text.slice(0, 140)}`);
  for (const h of errors) console.error(`ERROR ${h.rule} ${h.file}:${h.line} "${h.match}" | ${h.text.slice(0, 160)}`);
  for (const a of allow.filter((a) => !a.used)) console.warn(`copy-lint: allowlist entry matches nothing, remove it: ${a.file} ${a.rule} "${a.snippet}"`);
  console.log(`copy-lint: ${errors.length} error(s), ${allowed.length} allowed by scripts/copy-lint-allow.json, ${warnings.length} warning(s).`);
  if (errors.length) {
    console.error('copy-lint: fix the copy, or add a reasoned entry to scripts/copy-lint-allow.json.');
    process.exit(1);
  }
}

// Run only when invoked directly, so lintText() can be imported by other tools.
// Both paths go through realpath, so a symlinked checkout cannot make the
// check fail open (the build would then pass with no lint at all).
const real = (p) => { try { return realpathSync(p).toLowerCase(); } catch { return String(p).toLowerCase(); } };
if (process.argv[1] && real(fileURLToPath(import.meta.url)) === real(process.argv[1])) main();
