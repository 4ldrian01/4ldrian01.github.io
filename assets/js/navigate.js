/** Getting around: quick menu (Ctrl+K), project and certificate paging, shareable links, local time. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const make = (tag, { role, ...props } = {}) => {
    const element = Object.assign(document.createElement(tag), props);
    if (role) element.setAttribute('role', role);
    return element;
};

import { toast } from './toast.js';
import { discover, foundCount, nextHint, TOTAL } from './secrets.js';
import { PROFILE } from './data/profile.js';

/** "ping": real numbers from this page load, plus how fast I answer messages. */
function ping() {
    const nav = performance.getEntriesByType('navigation')[0];
    const first = nav ? Math.max(1, Math.round(nav.responseStart - nav.requestStart)) : '?';
    const ready = nav ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : '?';
    const line = `Reply from this site: first byte ${first} ms, page ready in ${ready} ms. Reply from me: ${PROFILE.replyTime}.`;
    // The first time, the message also says it counted as a find
    if (!discover('ping', line)) toast(line, 7000);
}

/** "sudo hire aldrian": a joke that is also the fastest way to start a conversation. */
function sudoHire() {
    jumpTo('contact');
    $('[data-subject="Internship opportunity"]').click();
    discover('sudo', 'Permission granted. The contact form is ready.');
}

/** The Konami code, for people who remember when games had cheat codes. */
function initKonami() {
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let at = 0;
    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea') || $('dialog[open]')) return;
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        at = key === code[at] ? at + 1 : Number(key === code[0]);
        if (at < code.length) return;
        at = 0;
        document.dispatchEvent(new Event('lab:storm'));
        discover('konami', '+30 lives. Packets everywhere.');
    });
}

function jumpTo(id) {
    document.getElementById(id).scrollIntoView();
    history.replaceState(null, '', `#${id}`);
    document.dispatchEvent(new CustomEvent('section:arrive', { detail: id }));
}

const openProject = (id) => $(`.row[data-project="${id}"]`)?.click();

/** Command menu, after the pattern used by Vercel and Linear. */
function initCommandMenu(projects) {
    const dialog = $('#commands');
    const input = $('#commandInput');
    const list = $('#commandList');
    const email = $('#copyEmail').dataset.email;

    const commands = [
        // Home, then every tab in the header, so a new section appears here by itself
        ...[$('.logo'), ...$$('.topnav a')].map((a, i) => ({ group: 'Go to', label: i ? a.textContent.trim() : 'Home', icon: 'fa-arrow-right', run: () => jumpTo(a.hash.slice(1)) })),
        ...Object.entries(projects).map(([id, p]) => ({ group: 'Projects', label: p.title, words: `${p.category} ${p.technologies.join(' ')}`, icon: 'fa-folder-open', run: () => openProject(id) })),
        { group: 'Actions', label: 'Copy email address', words: email, icon: 'fa-copy', run: () => navigator.clipboard.writeText(email).then(() => toast('Email copied'), () => toast(email)) },
        { group: 'Actions', label: 'Write a message', words: 'contact hire', icon: 'fa-paper-plane', run: () => { jumpTo('contact'); $('#name').focus({ preventScroll: true }); } },
        { group: 'Actions', label: 'Switch light or dark theme', words: 'mode', icon: 'fa-adjust', run: () => $('.theme-toggle').click() },
        // Profile links come from the footer, so they are written in one place
        ...$$('.footer ul a').map((a) => ({ group: 'Actions', label: `Open ${a.textContent.trim()}`, words: 'profile', icon: 'fa-external-link-alt', run: () => a.click() }))
    ];

    let found = [];
    let active = 0;

    const select = (index) => {
        active = (index + found.length) % found.length;
        $$('[role="option"]', list).forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
        const option = $(`#command-${active}`);
        input.setAttribute('aria-activedescendant', option?.id ?? '');
        option?.scrollIntoView({ block: 'nearest' });
    };

    const run = (command) => {
        dialog.close();
        command.run();
    };

    const render = () => {
        const query = input.value.trim().toLowerCase();
        const terms = query.split(/\s+/).filter(Boolean);
        const terminal = [
            ...(/^sudo\b/.test(query) ? [{ group: 'Terminal', label: 'sudo hire aldrian', icon: 'fa-terminal', run: sudoHire }] : []),
            ...(/^(ping|trace)/.test(query) ? [{ group: 'Terminal', label: 'ping aldrian', icon: 'fa-terminal', run: ping }] : [])
        ];
        // The progress line appears only after the first secret is found
        const progress = foundCount() ? [{ group: 'Secrets', label: `Secrets found: ${foundCount()} of ${TOTAL}. Need a hint?`, words: 'hint secret easter egg', icon: 'fa-key', run: () => toast(nextHint(), 6000) }] : [];
        found = [...terminal, ...commands, ...progress].filter((c) => terms.every((t) => `${c.group} ${c.label} ${c.words ?? ''}`.toLowerCase().includes(t)) || terminal.includes(c));
        const rows = [];
        found.forEach((command, i) => {
            if (command.group !== found[i - 1]?.group) rows.push(make('li', { className: 'command-group', textContent: command.group, role: 'presentation' }));
            const option = make('li', { id: `command-${i}`, className: 'command', role: 'option' });
            const icon = make('i', { className: `fas ${command.icon}` });
            icon.setAttribute('aria-hidden', 'true');
            option.append(icon, make('span', { textContent: command.label }));
            option.addEventListener('click', () => run(command));
            option.addEventListener('pointermove', () => { if (active !== i) select(i); });
            rows.push(option);
        });
        if (!found.length) rows.push(make('li', { className: 'command-group', textContent: 'Nothing matches. Try \u201cpython\u201d or \u201ccontact\u201d.', role: 'presentation' }));
        list.replaceChildren(...rows);
        $('#commandCount').textContent = `${found.length} ${found.length === 1 ? 'result' : 'results'}`;
        if (found.length) select(0);
        else input.removeAttribute('aria-activedescendant');
    };

    const open = () => {
        if (dialog.open) return dialog.close();
        if ($('dialog[open]')) return;
        input.value = '';
        render();
        dialog.showModal();
        list.scrollTop = 0;
    };

    input.addEventListener('input', render);
    input.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (step && found.length) select(active + step);
        else if (event.key === 'Enter' && found[active]) run(found[active]);
        else return;
        event.preventDefault();
    });
    $('.command-toggle').addEventListener('click', open);
    if (/Mac|iPhone|iPad/.test(navigator.platform)) $('.command-toggle kbd').textContent = '\u2318 K';
    document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            open();
        }
    });
}

/** Previous and next inside a project, plus a link that reopens it (#work/<id>). */
function initProjectPaging(projects) {
    const dialog = $('#projectDialog');
    let current = null;
    let returnTo = '';
    // Follows the filter, unless the open project is one the filter hides
    const shown = () => {
        const all = $$('.index .row');
        const visible = all.filter((row) => !row.closest('li').hidden).map((row) => row.dataset.project);
        return visible.includes(current) ? visible : all.map((row) => row.dataset.project);
    };
    const step = (by) => {
        const ids = shown();
        openProject(ids[(ids.indexOf(current) + by + ids.length) % ids.length]);
    };

    $$('[data-project]').forEach((button) => button.addEventListener('click', () => {
        current = button.dataset.project;
        const ids = shown();
        $('#projectPosition').textContent = `${ids.indexOf(current) + 1} of ${ids.length}`;
        $('.pager').hidden = ids.length < 2;
        if (!location.hash.startsWith('#work/')) returnTo = location.hash;
        else if (!dialog.open) returnTo = '#work';
        history.replaceState(null, '', `#work/${current}`);
    }));
    $('#projectPrev').addEventListener('click', () => step(-1));
    $('#projectNext').addEventListener('click', () => step(1));
    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });
    dialog.addEventListener('close', () => history.replaceState(null, '', returnTo || location.pathname + location.search));
    $('#projectShare').addEventListener('click', () => {
        const url = location.href;
        navigator.clipboard.writeText(url).then(() => { $('#projectShare span').textContent = 'Link copied'; }, () => { $('#projectShare span').textContent = 'Copy not available'; });
        setTimeout(() => { $('#projectShare span').textContent = 'Copy link'; }, 2500);
    });

    const openLinked = () => {
        const [, linked] = location.hash.match(/^#work\/([\w-]+)$/) ?? [];
        if (!Object.hasOwn(projects, linked ?? '')) return;
        document.getElementById('work').scrollIntoView();
        openProject(linked);
    };
    addEventListener('hashchange', openLinked);
    openLinked();
    $$('[data-jump]').forEach((button) => button.addEventListener('click', () => openProject(button.dataset.jump)));
}

/** Arrows, arrow keys and swipe through the certificates. */
function initCertificatePaging() {
    const dialog = $('#lightbox');
    const certificates = $$('.cert [data-zoom]');
    let index = -1;
    let startX = null;
    const step = (by) => {
        if (index >= 0) certificates[(index + by + certificates.length) % certificates.length].click();
    };

    $$('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
        index = certificates.indexOf(button);
        const title = index >= 0 ? button.closest('.cert').querySelector('h3').textContent : '';
        $('#lightboxCaption').textContent = title ? `${title} (${index + 1} of ${certificates.length})` : '';
        $$('.lightbox-step', dialog).forEach((arrow) => { arrow.hidden = index < 0; });
    }));
    $('#certPrev').addEventListener('click', () => step(-1));
    $('#certNext').addEventListener('click', () => step(1));
    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });
    dialog.addEventListener('pointerdown', (event) => { startX = event.clientX; });
    dialog.addEventListener('pointerup', (event) => {
        if (startX !== null && Math.abs(event.clientX - startX) > 60) step(event.clientX < startX ? 1 : -1);
        startX = null;
    });

    $$('[data-copy]').forEach((button) => button.addEventListener('click', () => {
        navigator.clipboard.writeText(button.dataset.copy).then(() => toast('Certificate code copied'), () => toast('Copy not available'));
    }));
}

function initLocalTime() {
    const output = $('#localTime');
    const format = new Intl.DateTimeFormat('en-PH', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });
    const show = () => { output.textContent = `It is ${format.format(new Date())} for me in Zamboanga City.`; };
    show();
    setInterval(show, 30000);
}

/** A hint in the message box that fits the chosen subject. */
function initMessageHints() {
    const message = $('#message');
    const hints = {
        'Internship opportunity': 'Company, role, start date and whether it is on site or remote',
        'Freelance project': 'What you need built, your deadline and budget range',
        'Hello, Aldrian': 'Say hello, and tell me where you found this site'
    };
    const fallback = message.placeholder;
    const subject = $('#subject');
    const show = () => { message.placeholder = hints[subject.value] ?? fallback; };
    subject.addEventListener('input', show);
    subject.form.addEventListener('reset', () => setTimeout(show));
    show();
}

function initBrief() {
    const dialog = $('#brief');
    $('#briefOpen').addEventListener('click', () => dialog.showModal());
    $('#briefCopy').addEventListener('click', () => {
        const lines = $$('#briefFacts div').map((row) => `${$('dt', row).textContent}: ${$('dd', row).textContent}`);
        const label = $('#briefCopy span');
        // The toast sits under an open dialog, so the button itself confirms
        navigator.clipboard.writeText(['Aldrian Muksan Sahid', ...lines, location.origin + location.pathname].join('\n'))
            .then(() => { label.textContent = 'Copied'; }, () => { label.textContent = 'Copy not available'; });
        setTimeout(() => { label.textContent = 'Copy this summary'; }, 2500);
    });
}

function initQuickContact() {
    const button = $('#quickContact');
    const onScreen = new Map();
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => onScreen.set(entry.target, entry.isIntersecting));
        button.hidden = [...onScreen.values()].some(Boolean);
    });
    [$('#home'), $('#contact'), $('.footer')].forEach((area) => observer.observe(area));
}

export function initNavigation(projects) {
    initBrief();
    initQuickContact();
    initCommandMenu(projects);
    initProjectPaging(projects);
    initCertificatePaging();
    initLocalTime();
    initMessageHints();
    initKonami();
}
