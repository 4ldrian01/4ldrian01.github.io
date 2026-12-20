// Applies the theme picked on the main page; without one the stylesheet follows the device
try {
    const theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch { /* storage blocked */ }
