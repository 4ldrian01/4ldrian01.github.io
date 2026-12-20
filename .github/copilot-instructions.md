# Repository notes

- Plain HTML, CSS and ES modules. `npm run build` (scripts/build.mjs, esbuild) assembles `index.html` from `src/index.template.html` plus `src/components/*.html`, and bundles `assets/css/main.css` and `assets/js/main.js` into `dist/`.
- Never edit `index.html` or `dist/` by hand; edit the sources and rebuild. Commit the rebuilt files.
- `<main id="main">` wraps the hero through contact sections and is added by the template. Section ids match the navigation labels: work, tools, certificates, about, contact.
- Theme follows the device setting until the visitor picks one; an inline script in the template sets it before first paint.
- JS entry is `assets/js/main.js` with `network.js`, `explore.js`, `navigate.js`, `contact-form.js` and `data/projects.js`. Project diagrams are in `scripts/schematics.mjs`. Styles live in `assets/css/site/`, one file per part of the page.
- The CSP forbids inline styles and HTML string injection (Trusted Types): use classes and `textContent`.
- Project data lives only in `assets/js/data/projects.js`; contact details and certificates only in `assets/js/data/profile.js`. Components use `{{email}}`-style tokens. Images are WebP in `assets/images/`.
- Keep animations behind `prefers-reduced-motion`, keep ARIA labels on interactive elements, and avoid new `!important` rules.
