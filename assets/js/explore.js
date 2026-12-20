/** Project preview stage, "where did you use this tool" lookup, and contact subject starters. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function initExplorer(explorer) {
    if (!explorer) return;
    const items = $$('.index li', explorer);
    const scenes = $$('.scene', explorer);
    const show = (item) => {
        const id = $('.row', item).dataset.preview;
        items.forEach((other) => other.classList.toggle('is-active', other === item));
        scenes.forEach((scene) => scene.classList.toggle('is-active', scene.dataset.scene === id));
    };
    items.forEach((item) => {
        item.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') show(item); });
        item.addEventListener('focusin', () => show(item));
    });
    document.addEventListener('work:filtered', () => {
        const first = items.find((item) => !item.hidden);
        if (first) show(first);
    });
}

export function initTools(projects) {
    const chips = $$('#tools .chip');
    const status = $('#toolUsage');
    const results = $('#toolProjects');
    // "Cisco" also covers "Cisco Packet Tracer"; "Java" must not cover "JavaScript"
    const uses = (project, tool) => project.technologies.some((t) => t === tool || t.startsWith(`${tool} `));

    chips.forEach((chip) => {
        chip.dataset.tool = chip.textContent;
        const count = Object.values(projects).filter((project) => uses(project, chip.dataset.tool)).length;
        if (!count) return;
        const badge = document.createElement('span');
        badge.className = 'chip-count';
        badge.textContent = count;
        badge.title = `${count} ${count === 1 ? 'project' : 'projects'}`;
        chip.append(' ', badge);
    });

    chips.forEach((chip) => chip.addEventListener('click', () => {
        const { tool } = chip.dataset;
        chips.forEach((other) => other.setAttribute('aria-pressed', String(other.dataset.tool === tool)));
        const found = Object.entries(projects).filter(([, project]) => uses(project, tool));
        status.textContent = found.length
            ? `${tool} is used in ${found.length} ${found.length === 1 ? 'project' : 'projects'}:`
            : `${tool}: no project listed here yet.`;
        results.replaceChildren(...found.map(([id, project]) => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = project.status ? `${project.title} (${project.status.toLowerCase()})` : project.title;
            // Reuse the Work row, which already opens the right dialog
            button.addEventListener('click', () => $(`.row[data-project="${id}"]`).click());
            item.append(button);
            return item;
        }));
    }));
}

export function initStarters(form) {
    if (!form) return;
    const subject = $('#subject', form);
    const chips = $$('[data-subject]', form);
    const mark = () => chips.forEach((chip) => chip.setAttribute('aria-pressed', String(subject.value === chip.dataset.subject)));
    chips.forEach((chip) => chip.addEventListener('click', () => {
        subject.value = chip.dataset.subject;
        // Lets the form save its draft and clear any error on the field
        subject.dispatchEvent(new Event('input', { bubbles: true }));
        ($$('#name, #email', form).find((field) => !field.value) ?? $('#message', form)).focus();
    }));
    subject.addEventListener('input', mark);
    form.addEventListener('reset', () => setTimeout(mark));
    mark();
}
