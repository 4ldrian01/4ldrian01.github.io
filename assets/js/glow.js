/**
 * A soft light that follows the mouse across cards. Mouse only, off for reduced motion,
 * and at most one update per frame.
 */
const CARDS = '.tool, .cert .zoom, .slot-paper, .scene, .row, .form, .proofs div';

export function initGlow() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    document.querySelectorAll(CARDS).forEach((card) => card.classList.add('glow'));

    let latest = null;
    const paint = () => {
        const card = latest.target.closest?.('.glow');
        if (card) {
            const box = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${latest.clientX - box.left}px`);
            card.style.setProperty('--my', `${latest.clientY - box.top}px`);
        }
        latest = null;
    };
    document.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse' || !fine.matches || still.matches) return;
        if (!latest) requestAnimationFrame(paint);
        latest = event;
    }, { passive: true });
}
