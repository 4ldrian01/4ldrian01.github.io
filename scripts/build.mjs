// Build script: assembles index.html from src/ and bundles CSS and JS with esbuild.
// Usage: npm run build
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../assets/js/data/projects.js';
import { PROFILE, CERTIFICATES, CERTIFICATE_SLOTS } from '../assets/js/data/profile.js';
import { SECTIONS, FILTERS } from '../assets/js/data/sections.js';
import { SCHEMATICS } from './schematics.mjs';
import JavaScriptObfuscator from 'javascript-obfuscator';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => resolve(root, ...p);
mkdirSync(at('dist'), { recursive: true });

// Asset URLs stay as written: they are relative to dist/, so the site also works when a preview
// server is started from a parent folder. An `external` pattern here broke the CSS imports on Windows.
const keepAssetUrls = {
    name: 'keep-asset-urls',
    setup: (b) => b.onResolve({ filter: /^\.\.\/assets\// }, (a) => ({ path: a.path, external: true })),
};

// 1. Bundle CSS (follows the @import chain in main.css) and JS (ES modules)
await build({ entryPoints: [at('assets/css/main.css')], bundle: true, minify: true, outfile: at('dist/app.min.css'), plugins: [keepAssetUrls], target: ['chrome100', 'safari15', 'firefox100'], logLevel: 'warning' });
await build({ entryPoints: [at('assets/js/main.js')], bundle: true, minify: true, format: 'esm', outfile: at('dist/app.min.js'), target: 'es2020', logLevel: 'warning' });

// Make the script hard to read. This is a speed bump, not protection: browsers still have to run the
// code, so anyone determined can read it. Options avoid eval, which the page's security policy forbids.
// `READABLE=1 npm run build` skips this while debugging.
if (!process.env.READABLE) {
    const hardened = JavaScriptObfuscator.obfuscate(readFileSync(at('dist/app.min.js'), 'utf8'), {
        sourceType: 'module', target: 'browser', compact: true, simplify: true,
        identifierNamesGenerator: 'hexadecimal', renameGlobals: false,
        stringArray: true, stringArrayThreshold: 0.8, stringArrayEncoding: ['base64'], stringArrayWrappersCount: 1, rotateStringArray: true, shuffleStringArray: true,
        selfDefending: false, debugProtection: false, disableConsoleOutput: false,
        controlFlowFlattening: false, deadCodeInjection: false, transformObjectKeys: false, unicodeEscapeSequence: false
    }).getObfuscatedCode();
    writeFileSync(at('dist/app.min.js'), hardened);
}

const hash = (f) => createHash('sha1').update(readFileSync(at(f))).digest('hex').slice(0, 8);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 2. Work section, generated from the project data
const projects = Object.entries(PROJECTS);
const when = (p) => esc(p.status ?? p.date.split(' ').pop());
const open = (id) => `type="button" data-project="${id}" aria-haspopup="dialog"`;
// A real screenshot when the project has one, otherwise its diagram
const shot = (p, src, theme) => `<img${theme ? ` class="${theme}"` : ''} src="${src}" alt="Screenshot of ${esc(p.title)}" width="1280" height="800" loading="lazy" decoding="async">`;
const art = (id, p) => {
    if (!p.image) return SCHEMATICS[id] ?? '';
    return p.imageLight ? shot(p, p.image, 'only-dark') + shot(p, p.imageLight, 'only-light') : shot(p, p.image);
};
const workList = `<div class="explorer">
        <ul class="index">
${projects.map(([id, p], i) => `            <li data-category="${p.filter}"${i ? '' : ' class="is-active"'}>
                <button class="row" ${open(id)} data-preview="${id}">
                    <span class="row-art">${art(id, p)}</span>
                    <span class="row-main"><span class="row-title">${esc(p.title)}</span><span class="row-summary">${esc(p.summary)}</span></span>
                    <span class="row-meta"><span>${esc(p.category)}</span><span class="${p.status ? 'row-status' : ''}">${when(p)}</span></span>
                </button>
            </li>`).join('\n')}
        </ul>
        <div class="stage">
${projects.map(([id, p], i) => `            <figure class="scene${i ? '' : ' is-active'}" data-scene="${id}">
                <div class="scene-art">${art(id, p)}</div>
                <figcaption>
                    <p class="scene-note">${p.image ? 'Screenshot' : 'Illustration of the idea, not a screenshot'}</p>
                    <h3>${esc(p.title)}</h3>
                    <ul class="tags">${p.technologies.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
                    <button class="btn" ${open(id)}>Open details<span class="sr-only"> about ${esc(p.title)}</span></button>
                </figcaption>
            </figure>`).join('\n')}
        </div>
    </div>`;
const unknown = projects.find(([, p]) => !FILTERS.some(([key]) => key === p.filter));
if (unknown) throw new Error(`Project ${unknown[0]}: filter "${unknown[1].filter}" is not listed in sections.js`);
const filters = FILTERS.map(([key, label]) => {
    const n = key === 'all' ? projects.length : projects.filter(([, p]) => p.filter === key).length;
    return `<button type="button" class="filter" data-filter="${key}" aria-pressed="${key === 'all'}">${label} <span>${n}</span></button>`;
}).join('\n        ');

// About timeline, newest first, from the project dates and the certificate dates
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const stamp = (month, year) => `${year}-${String(months.indexOf(month) + 1).padStart(2, '0')}`;
const certificates = CERTIFICATES.map((c) => ({ when: c.date.slice(0, 7), kind: 'Certificate', title: c.title }));
const dated = projects.filter(([, p]) => p.date).map(([id, p]) => ({ when: stamp(...p.date.split(' ')), kind: 'Project', title: p.title, id }));
const events = [...certificates, ...dated].sort((a, b) => b.when.localeCompare(a.when));
const current = projects.filter(([, p]) => p.status).map(([id, p]) => ({ when: null, kind: p.status, title: p.title, id }));
const entry = (e) => {
    const label = e.when ? `${months[Number(e.when.slice(5)) - 1].slice(0, 3)} ${e.when.slice(0, 4)}` : 'Now';
    const name = e.id ? `<button type="button" data-jump="${e.id}">${esc(e.title)}</button>` : `<a href="#certificates">${esc(e.title)}</a>`;
    return `<li${e.when ? '' : ' class="is-now"'}><span class="when">${label}</span><span class="what">${name}<span>${e.kind}</span></span></li>`;
};
const recent = [...current, ...events];
const timeline = `<h3 class="timeline-title">So far</h3>
                <ol class="timeline">${recent.slice(0, 5).map(entry).join('')}</ol>
                <details class="earlier"><summary>Show ${recent.length - 5} earlier</summary><ol class="timeline">${recent.slice(5).map(entry).join('')}</ol></details>`;

// Certificate cards, and the {{facts}} used in the components
const longDate = (iso) => `${Number(iso.slice(8))} ${months[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const external = 'target="_blank" rel="noopener noreferrer"';
const certificateCards = CERTIFICATES.map((c) => `<li class="cert">
            <button type="button" class="zoom" data-zoom aria-haspopup="dialog">
                <img src="${c.image}" alt="${esc(c.title)} certificate, ${esc(c.issuer)}" width="1400" height="1000" loading="lazy" decoding="async">
                <span class="sr-only">Enlarge</span>
            </button>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.issuer)} &middot; <time datetime="${c.date}">${longDate(c.date)}</time></p>
            <p class="proof">${c.verify
        ? `<a href="${c.verify}" ${external}>Verify on ${esc(c.issuer)} <i class="fas fa-external-link-alt" aria-hidden="true"></i><span class="sr-only">: ${esc(c.title)}</span></a>`
        : `<button type="button" class="copy-code" data-copy="${esc(c.code)}">Certificate code ${esc(c.code)} <i class="far fa-copy" aria-hidden="true"></i><span class="sr-only">, copy</span></button>`}</p>
        </li>`).join('\n        ');
// Placeholders are not certificates: they are left out of every count and cannot be opened
const slot = `<li class="cert cert-slot">
            <div class="slot-paper" aria-hidden="true"><span></span></div>
            <h3>Next certificate</h3>
            <p>Space reserved, not earned yet</p>
        </li>`;
const slots = Array(CERTIFICATE_SLOTS).fill(slot).join('\n        ');
const facts = {
    ...PROFILE,
    projectCount: projects.length,
    inProgressCount: projects.filter(([, p]) => p.status).length,
    certificateCount: CERTIFICATES.length,
    replyShort: PROFILE.replyTime.replace(/^within /, '').replace(/ hours?$/, ' h'),
    tel: PROFILE.phone.replace(/[^+\d]/g, ''),
    courses: CERTIFICATES.map((c) => c.short).join(', '),
    inProgress: projects.filter(([, p]) => p.status).map(([, p]) => p.title).join(', ') || 'Nothing listed right now'
};
const fill = (html) => html.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in facts)) throw new Error(`Unknown fact {{${key}}}`);
    return esc(facts[key]);
});

// 3. The CV button appears only once a real CV replaces the placeholder file
const cvPath = 'assets/documents/aldrian-sahid-cv.pdf';
const hasCv = existsSync(at(cvPath)) && !readFileSync(at(cvPath)).includes('PLACEHOLDER');
const cv = hasCv ? `<a href="${cvPath}" download class="btn"><i class="fas fa-download" aria-hidden="true"></i> Download CV</a>` : '';
if (!hasCv) console.warn(`Note: ${cvPath} is still a placeholder, so the "Download CV" button is hidden.`);

// 4. Assemble HTML from components (HTML comments stripped to keep the page small)
const comp = (name) => readFileSync(at('src/components', name), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/<!--(?!\w)[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const navLinks = SECTIONS.map((s) => `<a href="#${s.id}">${esc(s.label)}</a>`).join('\n            ');
const main = ['02-hero', ...SECTIONS.map((s) => s.file)]
    .map((n) => comp(`${n}.html`)).join('\n\n')
    .replace('<!--FILTERS-->', () => filters)
    .replace('<!--PROJECTS-->', () => workList)
    .replace('<!--CV-->', () => cv)
    .replace('<!--TIMELINE-->', () => timeline)
    .replace('<!--CERTIFICATES-->', () => `${certificateCards}\n        ${slots}`);

const tpl = readFileSync(at('src/index.template.html'), 'utf8').replace(/\r\n/g, '\n');
// Content-Security-Policy: allow only our own scripts plus the one inline theme script (by hash)
const inline = tpl.match(/<script>([\s\S]*?)<\/script>/)[1];
const cspHash = 'sha256-' + createHash('sha256').update(inline, 'utf8').digest('base64');
const html = tpl.replace('%%CSP_HASH%%', cspHash)
    .replace('<!--HEADER-->', () => comp('01-header.html').replaceAll('<!--NAV-->', () => navLinks))
    .replace('<!--MAIN-->', () => fill(main))
    .replace('<!--FOOTER-->', () => comp('08-footer.html'))
    .replace('%%HASH_CSS%%', hash('dist/app.min.css'))
    .replace('%%HASH_JS%%', hash('dist/app.min.js'));

writeFileSync(at('index.html'), html);
const kb = (f) => (readFileSync(at(f)).length / 1024).toFixed(1) + ' KB';
console.log(`index.html ${kb('index.html')} | app.min.css ${kb('dist/app.min.css')} | app.min.js ${kb('dist/app.min.js')}`);

for (const s of SECTIONS) if (!html.includes(`id="${s.id}"`)) throw new Error(`Section "${s.id}" is in sections.js but ${s.file}.html has no element with that id`);
