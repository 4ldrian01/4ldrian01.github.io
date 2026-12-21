/** Site entry point: theme, navigation, project filter and dialogs, lightbox, contact form. */
import { initContactForm } from './contact-form.js';
import { PROJECTS } from './data/projects.js';
import { initNetwork } from './network.js';
import { initExplorer, initTools, initStarters } from './explore.js';
import { initNavigation } from './navigate.js';
import { initCursor } from './cursor.js';
import { initGlow } from './glow.js';
import { initCount } from './count.js';
import { paginate, slider } from './paging.js';
import { greetDevelopers } from './secrets.js';
import { PROFILE } from './data/profile.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const root = document.documentElement;

function initTheme() {
    const button = $('.theme-toggle');
    const apply = (theme) => {
        root.dataset.theme = theme;
        const background = getComputedStyle(root).getPropertyValue('--bg').trim();
        $$('meta[name="theme-color"]').forEach((meta) => { meta.content = background; });
        $('i', button).className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    };
    apply(root.dataset.theme || 'dark');
    button.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        const swap = () => apply(next);
        const box = button.getBoundingClientRect();
        root.style.setProperty('--from-x', `${box.left + box.width / 2}px`);
        root.style.setProperty('--from-y', `${box.top + box.height / 2}px`);
        if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(swap);
        else swap();
        try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
    });
}

function isInside(event, element) {
    const box = element.getBoundingClientRect();
    return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
}

/** Native <dialog> gives focus trapping, Escape and focus return. */
function initDialogs() {
    $$('dialog').forEach((dialog) => {
        dialog.addEventListener('click', (event) => {
            const onBackdrop = event.target === dialog && !isInside(event, dialog);
            if (onBackdrop || event.target.closest('[data-close]') || event.target.closest('nav a')) dialog.close();
        });
    });
    $('.menu-toggle').addEventListener('click', () => $('#menu').showModal());
    addEventListener('resize', () => { if ($('#menu').open && !$('.menu-toggle').offsetParent) $('#menu').close(); });
}

function initNavSpy() {
    const links = $$('.topnav a, .menu nav a');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
                if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach((section) => observer.observe(section));
}

function initFilters() {
    const chips = $$('.filters .filter');
    const list = $('.work .index');
    const show = paginate(list, { size: 8, noun: 'projects', after: list });
    chips.forEach((chip) => chip.addEventListener('click', () => {
        const filter = chip.dataset.filter;
        chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        const count = show((item) => filter === 'all' || item.dataset.category === filter);
        document.dispatchEvent(new CustomEvent('work:filtered'));
        $('#filterStatus').textContent = `${count} ${count === 1 ? 'project' : 'projects'}`;
    }));
}

/** When the tabs no longer fit beside the name, the header switches to the menu button. */
function initNavFit() {
    const bar = $('.topbar');
    const nav = $('.topnav');
    const fit = () => {
        bar.classList.remove('is-compact');
        bar.classList.toggle('is-compact', nav.scrollWidth > nav.clientWidth + 1);
    };
    new ResizeObserver(fit).observe($('.topbar-inner'));
    document.fonts.ready.then(fit);
}

function initProjectDialog() {
    const dialog = $('#projectDialog');
    const list = (element, values) => element.replaceChildren(...values.map((value) => {
        const item = document.createElement('li');
        item.textContent = value;
        return item;
    }));
    // A button appears only when the project has that URL
    const link = (element, url) => {
        element.hidden = !url;
        if (url) element.href = url;
    };

    $$('[data-project]').forEach((button) => button.addEventListener('click', () => {
        const project = PROJECTS[button.dataset.project];
        if (!project) return;
        $('#dialogCategory').textContent = project.category;
        $('#dialogTitle').textContent = project.title;
        $('#dialogMeta').textContent = project.status ?? `${project.date} \u00b7 ${project.duration}`;
        $('#dialogDescription').textContent = project.description;
        $('#dialogFeaturesTitle').textContent = project.status ? 'Planned features' : 'Key features';
        const image = $('#dialogImage');
        image.hidden = !project.image;
        if (project.image) {
            image.src = (root.dataset.theme === 'light' && project.imageLight) || project.image;
            image.alt = `Screenshot of ${project.title}`;
        }
        const scheme = $('#dialogScheme');
        const drawing = project.image ? null : $(`[data-scene="${button.dataset.project}"] .scheme`);
        scheme.replaceChildren(...(drawing ? [drawing.cloneNode(true)] : []));
        scheme.hidden = !drawing;
        list($('#dialogTech'), project.technologies);
        list($('#dialogFeatures'), project.features);
        link($('#dialogLive'), project.live);
        link($('#dialogCode'), project.code);
        dialog.showModal();
        dialog.scrollTop = 0;
    }));
}

function initLightbox() {
    const dialog = $('#lightbox');
    const target = $('img', dialog);
    $$('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
        const source = $('img', button);
        // A thumbnail can name a larger picture to open
        target.src = button.dataset.full ?? (source.currentSrc || source.src);
        target.alt = source.alt;
        dialog.showModal();
    }));
}

function initCopyEmail() {
    const button = $('#copyEmail');
    const label = $('span', button);
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.email);
            label.textContent = 'Copied';
        } catch {
            label.textContent = 'Copy not available';
        }
        setTimeout(() => { label.textContent = 'Copy email'; }, 2500);
    });
}

// Links shared before the sections were renamed
const renamed = { '#portfolio': '#work', '#skills': '#tools', '#certifications': '#certificates' };
if (renamed[location.hash]) location.replace(renamed[location.hash]);

/** Plays a short entrance the first time a section is reached, by link, command menu or scrolling. */
function initArrival() {
    const arrive = (id) => {
        const section = document.getElementById(id);
        // Once per page load: a section that has already played stays still until the page is refreshed
        if (!section || !section.matches('main > section:not(.hero)')) return;
        section.classList.add('arrive');
    };
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link && link.hash.length > 1) arrive(link.hash.slice(1));
    });
    document.addEventListener('section:arrive', (event) => arrive(event.detail));

    // Scrolling down reveals each section once, with the same entrance
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const sections = $$('main > section:not(.hero)');
    root.classList.add('reveal-ready');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            if (!entry.target.classList.contains('arrive')) entry.target.classList.add('arrive');
        });
    // On touch screens it starts just before the section is in view, so a fast flick never meets a blank one
    }, { rootMargin: matchMedia('(pointer: coarse)').matches ? '0px 0px 15% 0px' : '0px 0px -12% 0px' });
    sections.forEach((section) => observer.observe(section));
}

/** Marks sections that are off screen, so their endless animations can pause. */
function initResting() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('is-away', !entry.isIntersecting)));
    $$('main > section').forEach((section) => observer.observe(section));
}

initTheme();
initResting();
initArrival();
initCount($$('.proofs dd'));
initDialogs();
initNavSpy();
initFilters();
slider($('.certs'), $$('[data-slide]'));
initNavFit();
initProjectDialog();
initExplorer($('.explorer'));
initTools(PROJECTS);
initNetwork($('#lab'));
initLightbox();
initCopyEmail();
$('#currentYear').textContent = new Date().getFullYear();
initContactForm($('#contactForm'));
initStarters($('#contactForm'));
initNavigation(PROJECTS);
initCursor();
initGlow();
greetDevelopers(PROFILE.email);
