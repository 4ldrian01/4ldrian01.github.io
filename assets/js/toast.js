/** One small message at the bottom of the screen. */
let timer;

export function toast(text, ms = 2500) {
    const box = document.querySelector('#toast');
    box.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { box.textContent = ''; }, ms);
}
