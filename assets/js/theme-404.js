// Same rule as the main page: the theme the visitor picked, else dark on touch screens and light on computers
let theme;
try { theme = localStorage.getItem('theme'); } catch { /* storage blocked */ }
if (theme !== 'light' && theme !== 'dark') theme = matchMedia('(pointer: coarse)').matches ? 'dark' : 'light';
document.documentElement.dataset.theme = theme;
