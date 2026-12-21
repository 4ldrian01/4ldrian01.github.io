/**
 * A ring that glides after the pointer and reacts to what is under it. The normal cursor stays,
 * so pointing is never slower. Mouse and trackpad only, and off when reduced motion is set.
 */
const CLICKABLE = 'a[href], button, summary, label, .node, [role="option"]';
// The ring steps aside where the pointer itself has something to say
const PLAIN = 'input, textarea, .slider-controls :disabled';
const EASE_MS = 70; // smaller follows more tightly

export function initCursor() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring);

    let x = 0;
    let y = 0;
    let toX = 0;
    let toY = 0;
    let frame = 0;
    let last = 0;

    const place = () => { ring.style.translate = `${x}px ${y}px`; };
    const follow = (now) => {
        const k = 1 - Math.exp(-(now - last) / EASE_MS);
        last = now;
        x += (toX - x) * k;
        y += (toY - y) * k;
        place();
        // Stops once it has arrived, so an idle page does no work
        frame = Math.abs(toX - x) + Math.abs(toY - y) > 0.2 ? requestAnimationFrame(follow) : 0;
    };
    const hide = () => ring.classList.remove('is-on');

    document.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || !fine.matches || still.matches) return hide();
        const under = event.target;
        // An open dialog covers the rest of the page, so the ring has to live inside it
        const home = under.closest('dialog[open]') ?? document.body;
        if (ring.parentElement !== home) home.append(ring);
        toX = event.clientX;
        toY = event.clientY;
        if (!ring.classList.contains('is-on')) {
            x = toX;
            y = toY;
            place();
        }
        ring.classList.add('is-on');
        ring.classList.toggle('is-over', Boolean(under.closest(CLICKABLE)));
        ring.classList.toggle('is-plain', Boolean(under.closest(PLAIN)));
        if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(follow);
        }
    });
    document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.addEventListener('pointercancel', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('pointerleave', hide);
    // A dialog that closes would take the ring with it
    document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('close', () => {
        hide();
        document.body.append(ring);
    }));
}
