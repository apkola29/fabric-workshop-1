// Builds the GitHub Pages site from the workshop's own Markdown, pictures, and notebooks.
// Nothing in this folder is workshop content: change the labs, not the site.
import { Marked } from 'marked';
import { createHash } from 'node:crypto';
import { closeSync, openSync, readSync } from 'node:fs';
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(here, 'dist');
const repo = process.env.GITHUB_REPOSITORY || 'apkola29/fabric-workshop-1';
const repoUrl = `https://github.com/${repo}`;
const zipUrl = `${repoUrl}/archive/refs/heads/main.zip`;
const siteName = 'Fabric Workshop';
const basePath = `/${repo.split('/')[1]}/`;

// Picture on each lab card; a card without a picture shows its number instead.
const covers = { 0: 'new-lakehouse.png', 1: 'csv-to-table.png', 2: 'copy-activity.png', 3: 'run-all.png', 4: 'chart.png', 5: 'report.png', 6: 'answer-and-dax.png' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const slugify = (text) => text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const relPath = (from, to) => path.posix.relative(from || '.', to || '.') || '.';
const dirHref = (from, to) => { const r = relPath(from, to); return r === '.' ? './' : `${r}/`; };
const hash = (...parts) => createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 8);
const formatSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const upFrom = (page) => (page.dir ? `${page.dir.split('/').map(() => '..').join('/')}/` : './');

function pngSize(file) {
  try {
    const fd = openSync(file, 'r');
    const buf = Buffer.alloc(24);
    readSync(fd, buf, 0, 24, 0);
    closeSync(fd);
    return buf.toString('latin1', 1, 4) === 'PNG' ? { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) } : null;
  } catch {
    return null;
  }
}

async function walk(rel) {
  const found = [];
  for (const entry of await readdir(path.join(root, rel), { withFileTypes: true })) {
    const child = path.posix.join(rel, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(child)));
    else found.push(child);
  }
  return found;
}

// ---------- sources ----------
const repoFiles = new Set([
  ...(await readdir(root, { withFileTypes: true })).filter((e) => e.isFile()).map((e) => e.name),
  ...(await walk('labs')),
]);
const copied = [...repoFiles].filter((f) => f.startsWith('labs/') && !f.endsWith('/README.md'));
const labDirs = (await readdir(path.join(root, 'labs'), { withFileTypes: true }))
  .filter((e) => e.isDirectory() && /^lab-\d+$/.test(e.name))
  .map((e) => e.name)
  .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));

const pages = [
  { id: 'home', kind: 'home', src: 'README.md', dir: '' },
  ...labDirs.map((d) => ({ id: d, kind: 'lab', n: Number(d.slice(4)), src: `labs/${d}/README.md`, dir: `labs/${d}` })),
  { id: 'troubleshooting', kind: 'doc', src: 'TROUBLESHOOTING.md', dir: 'troubleshooting' },
  { id: 'datasets', kind: 'doc', src: 'DATASETS.md', dir: 'datasets' },
];
const home = pages[0];
const labs = pages.filter((p) => p.kind === 'lab');
const bySrc = new Map(pages.map((p) => [p.src, p]));

function resolveHref(href, page) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return { href, external: true };
  if (href.startsWith('#')) return { href };
  const [, pathPart, tail] = href.match(/^([^#?]*)(.*)$/);
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(page.src), decodeURI(pathPart)));
  const dest = bySrc.get(target);
  if (dest) return { href: dirHref(page.dir, dest.dir) + (tail.startsWith('#') ? tail : '') };
  if (copied.includes(target)) return { href: relPath(page.dir, target) + tail, asset: target };
  if (repoFiles.has(target)) return { href: `${repoUrl}/blob/main/${target}${tail}`, external: true };
  throw new Error(`${page.src}: broken link "${href}"`);
}

// ---------- markdown ----------
function renderer(ctx) {
  return {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const text = plain(html);
      let id = slugify(text);
      const seen = ctx.slugs.get(id) ?? 0;
      ctx.slugs.set(id, seen + 1);
      if (seen) id = `${id}-${seen}`;
      if (depth === 2) ctx.headings.push({ id, text });
      const cls = /^checkpoint/i.test(text) ? ' class="checkpoint"' : '';
      return `<h${depth} id="${id}"${cls}>${html}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${depth}>\n`;
    },
    code({ text, lang }) {
      const l = (lang || '').trim().split(/\s+/)[0];
      const names = { sql: 'SQL', dax: 'DAX', python: 'Python', json: 'JSON', text: 'Text' };
      return `<div class="code"><div class="code-head"><span>${esc(names[l] || l || 'Text')}</span><button class="copy" type="button">Copy</button></div><pre><code${l ? ` class="language-${esc(l)}"` : ''}>${esc(text)}</code></pre></div>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const r = resolveHref(href, ctx.page);
      const t = title ? ` title="${esc(title)}"` : '';
      if (!r.external) return `<a href="${esc(r.href)}"${t}>${text}</a>`;
      return `<a href="${esc(r.href)}"${t} target="_blank" rel="noopener noreferrer">${text}<span class="sr-only"> (opens in a new tab)</span></a>`;
    },
    image({ href, title, text }) {
      const r = resolveHref(href, ctx.page);
      const size = r.asset ? pngSize(path.join(root, r.asset)) : null;
      const dims = size ? ` width="${size.w}" height="${size.h}"` : '';
      const t = title ? ` title="${esc(title)}"` : '';
      return `<button class="zoom" type="button"><img src="${esc(r.href)}" alt="${esc(text)}"${t}${dims} loading="lazy" decoding="async"></button>`;
    },
    list(token) {
      const tag = token.ordered ? 'ol' : 'ul';
      const start = token.ordered && token.start !== '' && token.start !== 1 ? ` start="${token.start}" style="--start:${token.start}"` : '';
      return `<${tag}${start}>\n${token.items.map((item) => this.listitem(item)).join('')}</${tag}>\n`;
    },
    listitem(item) {
      const body = this.parser.parse(item.tokens);
      const task = item.task && !item.loose && body.match(/^(<input [^>]*>)\s*([\s\S]*)$/);
      return task ? `<li class="task"><label>${task[1]}<span>${task[2]}</span></label></li>\n` : `<li>${body}</li>\n`;
    },
    checkbox({ checked }) {
      return `<input class="check" type="checkbox" data-id="${ctx.page.id}-c${ctx.checks++}"${checked ? ' checked' : ''}> `;
    },
  };
}

function renderTokens(tokens, page) {
  const ctx = { page, slugs: new Map(), headings: [], checks: 0 };
  const marked = new Marked({ gfm: true, renderer: renderer(ctx) });
  const html = marked
    .parser(tokens)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<h2 id="[^"]*" class="checkpoint">[\s\S]*?(?=<h2 |$)/g, (section) => `<section class="checkpoint-card">${section}</section>\n`);
  return { html, ctx };
}

const lex = (md) => new Marked({ gfm: true }).lexer(md);
const inline = (md, page) => renderTokens([{ type: 'paragraph', raw: md, text: md, tokens: lex(md)[0]?.tokens ?? [] }], page).html.replace(/^<p>|<\/p>\s*$/g, '');

// ---------- reading each page ----------
for (const page of pages) {
  const tokens = lex(await readFile(path.join(root, page.src), 'utf8'));
  const h1 = tokens.find((t) => t.type === 'heading' && t.depth === 1);
  if (!h1) throw new Error(`${page.src}: no H1`);
  page.h1 = h1.text;
  page.tokens = tokens.filter((t) => t !== h1);
  page.title = h1.text;
  if (page.kind !== 'lab') continue;

  const m = h1.text.match(/^Lab (\d+)\s+[—–-]\s+(.+)$/);
  if (!m) throw new Error(`${page.src}: H1 must read "Lab N — Title"`);
  page.title = m[2];
  const first = page.tokens.find((t) => t.type !== 'space');
  const meta = first?.type === 'paragraph' && first.raw.match(/^\*\*Time:\*\*\s*(.+?)\.\s+\*\*Goal:\*\*\s*([\s\S]+?)\s*$/);
  if (!meta) throw new Error(`${page.src}: first paragraph must read "**Time:** … **Goal:** …"`);
  page.time = meta[1];
  page.goalMd = meta[2];
  // The generated previous/next cards replace the closing "Next:" line.
  page.tokens = page.tokens.filter((t) => t !== first && !(t.type === 'paragraph' && /^\*\*Next:\*\*/.test(t.raw)));
  const assets = [...repoFiles].filter((f) => f.startsWith(`labs/${page.id}/assets/`)).sort();
  page.files = await Promise.all(assets.map(async (f) => ({ href: relPath(page.dir, f), name: path.posix.basename(f), size: (await stat(path.join(root, f))).size })));
}

// The overview: a tagline, a "Start here" section holding the labs table, then more sections.
{
  const t = home.tokens;
  const firstH2 = t.findIndex((x) => x.type === 'heading' && x.depth === 2);
  const startAt = t.findIndex((x) => x.type === 'heading' && /^start here$/i.test(x.text));
  const tagline = t.find((x) => x.type === 'paragraph');
  if (!tagline || firstH2 < 0 || startAt < 0) throw new Error('README.md must open with a tagline and contain a "Start here" section');
  const next = t.findIndex((x, i) => i > startAt && x.type === 'heading' && x.depth === 2);
  const section = t.slice(startAt + 1, next < 0 ? undefined : next);
  const table = section.find((x) => x.type === 'table');
  if (!table) throw new Error('README.md "Start here" must hold the labs table');
  home.tagline = tagline.raw;
  home.intro = section.filter((x) => x !== table);
  home.others = next < 0 ? [] : t.slice(next);
  home.hours = section.map((x) => x.raw ?? '').join('').match(/roughly\s+(\d+)\s+hours/i)?.[1];
  for (const row of table.rows) {
    const href = row[0].tokens.find((x) => x.type === 'link')?.href;
    const lab = href && bySrc.get(path.posix.normalize(href));
    if (lab?.kind !== 'lab') throw new Error(`README.md labs table: "${row[0].text}" is not a lab`);
    Object.assign(lab, { duration: row[2].text, capacity: plain(inline(row[3].text, home)) });
  }
  const missing = labs.filter((l) => !l.duration);
  if (missing.length) throw new Error(`README.md labs table is missing ${missing.map((l) => l.id).join(', ')}`);
}

// ---------- chrome ----------
const icons = {
  clock: '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  bolt: '<path d="M11 2 4.5 11H9l-1 7 6.5-9H10z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  download: '<path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow: '<path d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  menu: '<path d="M3 5.5h14M3 10h14M3 14.5h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  theme: '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor"/>',
  github: '<path fill="currentColor" transform="scale(1.25)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
const layers = (cls) => `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect x="3" y="21" width="26" height="7" rx="2" fill="#b87333"/><rect x="3" y="12.5" width="26" height="7" rx="2" fill="#a7adb5"/><rect x="3" y="4" width="26" height="7" rx="2" fill="#e0b13a"/></svg>`;

const staticFiles = ['site.css', 'site.js', 'favicon.svg'];
const staticDir = path.join(here, 'static');
const version = hash(...(await Promise.all(staticFiles.map((f) => readFile(path.join(staticDir, f), 'utf8')))));

// Render the labs first: the checkpoint counts feed the navigation and the cards.
for (const page of labs) {
  const { html, ctx } = renderTokens(page.tokens, page);
  Object.assign(page, { body: html, headings: ctx.headings, checks: ctx.checks });
}

function sidebar(page, up) {
  const link = (p, label) => `<a href="${up}${p.dir ? `${p.dir}/` : ''}"${p === page ? ' aria-current="page"' : ''}>${label}</a>`;
  const items = labs.map((p) => `<li data-lab="${p.id}">${link(p, `<span class="num">${p.n}</span><span class="label">${esc(p.title)}</span><span class="progress" data-progress="${p.id}" data-total="${p.checks}"><span class="count">0/${p.checks}</span><span class="sr-only"> checkpoint items ticked</span></span>`)}</li>`);
  const docs = pages.filter((p) => p.kind === 'doc').map((p) => `<li>${link(p, esc(p.title))}</li>`);
  return `<nav id="sidebar" class="sidebar" aria-label="Workshop">
  <ul class="overview"><li>${link(home, 'Overview')}</li></ul>
  <p class="group">Labs</p>
  <ol class="labnav">${items.join('')}</ol>
  <p class="group">More</p>
  <ul class="more">${docs.join('')}<li><a href="${zipUrl}">Download workshop files (ZIP)</a></li></ul>
</nav>`;
}

function layout({ page, title, description, main, up, overview = false }) {
  const pageTitle = overview ? `${siteName} | Microsoft Fabric hands-on labs` : `${title} | ${siteName}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${up}static/favicon.svg?v=${version}" type="image/svg+xml">
<script>try{var t=localStorage.getItem('fw-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="${up}static/site.css?v=${version}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="sidebar">${icon('menu')}<span>Menu</span></button>
  <a class="brand" href="${up}">${layers('logo')}<span>${siteName}</span></a>
  <div class="top-actions">
    <a class="top-link" href="${up}troubleshooting/">Troubleshooting</a>
    <a class="top-link" href="${repoUrl}" target="_blank" rel="noopener noreferrer">${icon('github')}<span>GitHub</span><span class="sr-only"> (opens in a new tab)</span></a>
    <button class="theme-btn" type="button" aria-pressed="false" aria-label="Dark mode">${icon('theme')}</button>
  </div>
</header>
<div class="shell">
${sidebar(page, up)}
<main id="main" class="main${overview ? ' overview-page' : ''}">
${main}
</main>
</div>
<footer class="footer">
  <p>Hands-on labs for Microsoft Fabric. Sample data from <a href="${up}datasets/">Microsoft Learning</a>. <a href="${repoUrl}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">License<span class="sr-only"> (opens in a new tab)</span></a> · <a href="${repoUrl}/blob/main/${page.src}" target="_blank" rel="noopener noreferrer">View this page on GitHub<span class="sr-only"> (opens in a new tab)</span></a> · <button class="reset" type="button">Reset my progress</button></p>
</footer>
<script src="${up}static/site.js?v=${version}" defer></script>
</body>
</html>
`;
}

// ---------- lab and doc pages ----------
function filesBlock(page) {
  if (!page.files.length) return '';
  const kind = (n) => ({ '.ipynb': 'Notebook', '.csv': 'CSV file' })[path.extname(n)] ?? 'File';
  const items = page.files.map((f) => `<li><a href="${esc(f.href)}" download>${esc(f.name)}</a><span>${kind(f.name)} · ${formatSize(f.size)}</span></li>`).join('');
  return `<section class="files" aria-labelledby="files-h"><h2 id="files-h">${icon('download')}Files for this lab</h2><ul>${items}</ul></section>`;
}

function toc(headings) {
  if (headings.length < 2) return '';
  const list = headings.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('');
  return `<aside class="rail" aria-label="On this page"><p>On this page</p><ol>${list}</ol></aside>`;
}

function pager(page) {
  const i = labs.indexOf(page);
  const card = (dir, href, label, name) => `<a class="pager-link ${dir}" rel="${dir}" href="${href}"><span>${label}</span><strong>${esc(name)}</strong></a>`;
  const labCard = (dir, p, label) => card(dir, dirHref(page.dir, p.dir), label, `Lab ${p.n} · ${p.title}`);
  const prev = i === 0 ? card('prev', dirHref(page.dir, ''), 'Previous', 'Overview') : labCard('prev', labs[i - 1], 'Previous');
  const next = i === labs.length - 1 ? card('next', `${dirHref(page.dir, 'troubleshooting')}#clean-up-when-you-finish`, 'Finish', 'Clean up when you finish') : labCard('next', labs[i + 1], 'Next');
  return `<nav class="pager" aria-label="Lab navigation">${prev}${next}</nav>`;
}

for (const page of pages.filter((p) => p.kind !== 'home')) {
  const up = upFrom(page);
  const isLab = page.kind === 'lab';
  const { html: body, ctx } = isLab ? { html: page.body, ctx: page } : renderTokens(page.tokens, page);
  const goal = isLab ? inline(page.goalMd, page) : '';
  const head = isLab
    ? `<header class="lab-head"><p class="eyebrow">Lab ${page.n}</p><h1>${esc(page.title)}</h1><ul class="chips"><li>${icon('clock')}<span><span class="sr-only">Time: </span>${esc(page.time)}</span></li><li>${icon('bolt')}<span><span class="sr-only">Capacity: </span>${esc(page.capacity)}</span></li></ul><p class="goal"><strong>Goal:</strong> ${goal}</p></header>`
    : `<header class="lab-head"><h1>${esc(page.title)}</h1></header>`;
  const main = `<div class="article"><article class="doc">
${head}
${isLab ? filesBlock(page) : ''}
<div class="content">
${body}
</div>
${isLab ? pager(page) : ''}
</article>
${toc(ctx.headings)}
</div>`;
  const description = isLab ? `Lab ${page.n}: ${plain(goal).replace(/\.$/, '')}.` : `${page.title} for the ${siteName}.`;
  page.html = layout({ page, title: isLab ? `Lab ${page.n} · ${page.title}` : page.title, description, main, up });
}

const sentence = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- overview page ----------
{
  const up = './';
  const lead = inline(home.tagline, home);
  const intro = renderTokens(home.intro, home).html;
  const sections = renderTokens(home.others, home).html;
  const cards = labs
    .map((lab) => {
      const dir = lab.dir;
      const cover = covers[lab.n];
      const hasCover = cover && copied.includes(`${dir}/images/${cover}`);
      const thumb = hasCover ? `<img src="${dir}/images/${esc(cover)}" alt="" loading="lazy" decoding="async">` : '';
      return `<li class="card" data-lab="${lab.id}">
  <a class="card-link" href="${dir}/">
    <span class="cover${hasCover ? '' : ' no-img'}" data-n="${lab.n}">${thumb}<span class="badge">Lab ${lab.n}</span></span>
    <span class="card-body">
      <span class="card-title">${esc(lab.title)}</span>
      <span class="card-text">${esc(sentence(plain(inline(lab.goalMd, lab))))}</span>
      <span class="card-meta"><span>${icon('clock')}${esc(lab.duration)}</span><span>${icon('bolt')}${esc(lab.capacity)}</span></span>
      <span class="progress bar" data-progress="${lab.id}" data-total="${lab.checks}"><span class="track"><span class="fill"></span></span><span class="count">0/${lab.checks}</span><span class="sr-only"> checkpoint items ticked</span></span>
    </span>
  </a>
</li>`;
    })
    .join('\n');
  const stats = [`Lab 0 setup + ${labs.filter((l) => l.n > 0).length} labs`, home.hours ? `about ${home.hours} hours` : null, 'Runs in your browser'].filter(Boolean);
  const main = `<section class="hero">
  <div class="hero-copy">
    <p class="eyebrow">Hands-on labs</p>
    <h1>${esc(home.h1)}</h1>
    <p class="lead">${lead}</p>
    <p class="actions"><a class="btn primary" href="labs/lab-0/">Start with Lab 0 ${icon('arrow')}</a><a class="btn" href="${zipUrl}">${icon('download')}Download workshop files</a><a class="btn" href="${repoUrl}" target="_blank" rel="noopener noreferrer">${icon('github')}View on GitHub<span class="sr-only"> (opens in a new tab)</span></a></p>
    <ul class="stats">${stats.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </div>
  ${layers('hero-art')}
</section>
<div class="home-body">
  <section class="path" aria-labelledby="path-h">
    <h2 id="path-h">Start here</h2>
    <div class="content">${intro}</div>
    <ol class="cards">
${cards}
    </ol>
  </section>
  <div class="content">
${sections}
  </div>
</div>`;
  home.html = layout({ page: home, title: home.h1, description: plain(lead), main, up, overview: true });
}

const notFound = { id: '404', kind: 'doc', src: 'README.md', dir: '' };
notFound.html = layout({
  page: notFound,
  title: 'Page not found',
  description: 'The page you asked for does not exist.',
  up: basePath,
  main: `<div class="article"><article class="doc"><header class="lab-head"><h1>Page not found</h1></header><div class="content"><p>That page does not exist. Start from the <a href="${basePath}">overview</a> or pick a lab from the menu.</p></div></article></div>`,
});

// ---------- write ----------
await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'static'), { recursive: true });
for (const f of staticFiles) await cp(path.join(staticDir, f), path.join(dist, 'static', f));
for (const f of copied) {
  await mkdir(path.dirname(path.join(dist, f)), { recursive: true });
  await cp(path.join(root, f), path.join(dist, f));
}
const written = new Map();
for (const page of [...pages, notFound]) {
  const out = page === notFound ? '404.html' : path.posix.join(page.dir, 'index.html');
  await mkdir(path.dirname(path.join(dist, out)), { recursive: true });
  await writeFile(path.join(dist, out), page.html);
  written.set(out, page.html);
}

// ---------- check the result: every local link, picture, and anchor must resolve ----------
const outFiles = new Set([...written.keys(), ...staticFiles.map((f) => `static/${f}`), ...copied]);
const idsOf = new Map([...written].map(([f, html]) => [f, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const problems = [];
for (const [file, html] of written) {
  if (file === '404.html') continue;
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue;
    const [, p, frag] = url.match(/^([^#?]*)(?:\?[^#]*)?(?:#(.*))?$/);
    let target = p ? path.posix.normalize(path.posix.join(path.posix.dirname(file), p)) : file;
    if (p && (p.endsWith('/') || target === '.')) target = path.posix.join(target === '.' ? '' : target, 'index.html');
    if (!outFiles.has(target)) problems.push(`${file}: missing ${url}`);
    else if (frag && idsOf.has(target) && !idsOf.get(target).has(frag)) problems.push(`${file}: no anchor #${frag} in ${target}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Built ${written.size} pages and ${outFiles.size - written.size} files into ${path.relative(process.cwd(), dist) || '.'}`);
