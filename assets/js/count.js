/**
 * Counts numbers up from zero on every page load, once they are on screen.
 * The page already holds the real values, so without scripts or with reduced motion nothing changes.
 */
const DURATION = 1400;
const STAGGER = 150;

export function initCount(numbers) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const run = (element, delay) => {
        // Keeps what surrounds the number, such as the "h" in "24 h"
        const [, before, digits, after] = element.textContent.match(/^(\D*)(\d+)(.*)$/s) ?? [];
        if (!digits) return;
        const target = Number(digits);
        const show = (value) => { element.textContent = `${before}${value}${after}`; };
        let start;
        const step = (now) => {
            start ??= now + delay;
            const progress = Math.min(Math.max((now - start) / DURATION, 0), 1);
            show(Math.round(target * (1 - (1 - progress) ** 3)));
            if (progress < 1) requestAnimationFrame(step);
        };
        show(0);
        requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
            observer.unobserve(entry.target);
            run(entry.target, index * STAGGER);
        });
    });
    numbers.forEach((element) => observer.observe(element));
}
