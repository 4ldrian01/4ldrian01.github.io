/**
 * Long lists show one page at a time with a "Show more" button, so adding projects or certificates
 * does not make the page longer or load more pictures up front.
 */
export function paginate(list, { size, noun, after }) {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'btn show-more' });
    after.after(button);
    let limit = size;
    let matches = () => true;

    const update = () => {
        let count = 0;
        [...list.children].forEach((item) => {
            const match = matches(item);
            if (match) count += 1;
            item.hidden = !match || count > limit;
        });
        button.hidden = count <= limit;
        button.textContent = `Show ${Math.min(size, count - limit)} more ${noun}`;
        return count;
    };

    button.addEventListener('click', () => {
        const next = [...list.children].filter(matches)[limit];
        limit += size;
        update();
        next?.querySelector('button, a')?.focus();
    });
    update();

    /** Shows a different subset, starting again from the first page. Returns how many match. */
    return (test) => {
        matches = test;
        limit = size;
        return update();
    };
}

/** Previous and next buttons for a row that scrolls sideways. Swiping and the trackpad work as usual. */
export function slider(track, buttons) {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let queued = false;
    const update = () => {
        queued = false;
        const end = track.scrollWidth - track.clientWidth;
        buttons.forEach((button) => { button.disabled = Number(button.dataset.slide) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= end - 2; });
        buttons[0].parentElement.hidden = end <= 2;
    };
    buttons.forEach((button) => button.addEventListener('click', () => {
        const card = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
        track.scrollBy({ left: Number(button.dataset.slide) * card, behavior: still.matches ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    new ResizeObserver(update).observe(track);
}
