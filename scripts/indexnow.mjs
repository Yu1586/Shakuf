#!/usr/bin/env node
/**
 * Tells IndexNow (Bing, Copilot, Yandex, Seznam, Naver) which pages changed,
 * so they are re-crawled within hours instead of days.
 *
 * A MANUAL step, run by Yuval after a deploy is live. It never runs in the
 * build, and it sends nothing unless --send is given. The pages themselves
 * make no third-party request; only this script talks to IndexNow.
 *
 * The key is the file site/<key>.txt, whose content is the key itself. It must
 * be live at https://shakuf.yuvalrahamim.com/<key>.txt before the first ping,
 * or IndexNow rejects the request (403).
 *
 * Which URLs: every page whose source file changed between --since (default:
 * the commit before HEAD) and HEAD, read from git. Pages whose only change is
 * the shared header, footer or head partial still count as changed, because
 * their served HTML changed. Pass URLs or paths as arguments to choose them by
 * hand instead.
 *
 * Usage:
 *   node scripts/indexnow.mjs                      dry run: list what would be sent
 *   node scripts/indexnow.mjs --since <git-ref>    compare against another commit,
 *                                                  e.g. the commit of the last deploy
 *   node scripts/indexnow.mjs /law/ /setup/        dry run for these paths only
 *                                                  (Git Bash rewrites /law/ into a Windows
 *                                                  path; the script undoes that, or use
 *                                                  PowerShell or full https:// URLs)
 *   node scripts/indexnow.mjs --since <ref> --send send the list to api.indexnow.org
 *
 * Exit codes: 0 sent (or dry run), 1 nothing to send or a bad argument,
 * 2 IndexNow refused the request. No dependencies (Node 20 fetch).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'shakuf.yuvalrahamim.com';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

// Source file -> public URL. Keep in step with TARGETS in build-site-partials.mjs.
const PAGES = {
  'site/index.html': '/',
  'site/setup/index.html': '/setup/',
  'site/setup/reference/index.html': '/setup/reference/',
  'site/disclaimer/index.html': '/disclaimer/',
  'site/terms/index.html': '/terms/',
  'site/changelog/index.html': '/changelog/',
  'site/accessibility/index.html': '/accessibility/',
  'site/en/index.html': '/en/',
  'site/llms.txt': '/llms.txt',
  'site/setup.md': '/setup.md',
  'site/setup.en.md': '/setup.en.md',
};

// Pages that exist but must not be sent while they are drafts. /law/ carries the "טיוטה" mark and is
// noindex until Yuval approves its wording; when he removes the mark, move it back into PAGES (and drop
// the noindex, restore its FAQPage JSON-LD and its sitemap entry; see the comment in site/law/index.html).
const DRAFTS = new Set(['/law/']);

function key() {
  const files = readdirSync(join(ROOT, 'site')).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (files.length !== 1) throw new Error(`expected one site/<32 hex>.txt key file, found ${files.length}`);
  const k = readFileSync(join(ROOT, 'site', files[0]), 'utf8').trim();
  if (`${k}.txt` !== files[0]) throw new Error(`key file ${files[0]} does not contain its own name`);
  return k;
}

function changedSince(ref) {
  const out = execFileSync('git', ['diff', '--name-only', `${ref}..HEAD`, '--', 'site'], { cwd: ROOT, encoding: 'utf8' });
  const files = out.split('\n').map((s) => s.trim()).filter(Boolean);
  return [...new Set(files.filter((f) => PAGES[f]).map((f) => PAGES[f]))];
}

async function main() {
  const args = process.argv.slice(2);
  const send = args.includes('--send');
  const sinceAt = args.indexOf('--since');
  const since = sinceAt >= 0 ? args[sinceAt + 1] : 'HEAD~1';
  if (sinceAt >= 0 && !since) { console.error('--since needs a git ref'); process.exit(1); }
  const explicit = args.filter((a, i) => !a.startsWith('--') && !(sinceAt >= 0 && i === sinceAt + 1));

  const paths = explicit.length
    ? explicit.map((u) => (u.startsWith(ORIGIN) ? u.slice(ORIGIN.length) : u.replace(/^[A-Za-z]:[\\/].*?[\\/]Git(?=\/)/, '')))
    : changedSince(since);
  const drafts = paths.filter((p) => DRAFTS.has(p));
  if (drafts.length) { console.error(`draft, not sent until approved: ${drafts.join(', ')}`); process.exit(1); }
  const bad = paths.filter((p) => !Object.values(PAGES).includes(p));
  if (bad.length) { console.error(`not a page of this site: ${bad.join(', ')}`); process.exit(1); }
  if (!paths.length) { console.log(`Nothing changed under site/ since ${since}. Nothing to send.`); process.exit(1); }

  const k = key();
  const body = { host: HOST, key: k, keyLocation: `${ORIGIN}/${k}.txt`, urlList: paths.map((p) => ORIGIN + p) };
  console.log(`${send ? 'Sending' : 'Dry run, would send'} ${body.urlList.length} URL(s) to ${ENDPOINT}:`);
  for (const u of body.urlList) console.log(`  ${u}`);
  if (!send) { console.log('Add --send to submit, after the deploy is live.'); return; }

  const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
  console.log(`IndexNow answered ${res.status} ${res.statusText}`);
  // 200 and 202 are success; 403 means the key file is not live yet; 422 means a URL is not on the host.
  if (res.status !== 200 && res.status !== 202) process.exit(2);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
