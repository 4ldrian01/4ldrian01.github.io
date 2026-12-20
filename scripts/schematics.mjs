// Animated line diagrams for the Work section, one per project id. Drawn from each project's
// feature list; they illustrate the idea and are not screenshots. Motion lives in interactive.css.
const svg = (body) => `<svg class="scheme" viewBox="0 0 320 200" aria-hidden="true" focusable="false">${body}</svg>`;
const box = (x, y, w, h, cls = '', r = 6) => `<rect${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const line = (d, cls = '') => `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>`;
const text = (x, y, s, cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}">${s}</text>`;
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

export const SCHEMATICS = {
    'campus-network': svg([
        box(122, 16, 76, 30, 'hot'), text(160, 35, 'CORE'),
        times(3, (i) => {
            const x = 56 + i * 104;
            return line(`M160 46 V72 H${x} V98`) + line(`M160 46 V72 H${x} V98`, 'flow')
                + box(x - 44, 98, 88, 84, 'zone') + text(x, 116, `VLAN ${(i + 1) * 10}`)
                + times(3, (j) => box(x - 33 + j * 24, 134, 18, 14, '', 3) + line(`M${x - 24 + j * 24} 148 V162`));
        })
    ].join('')),

    'network-security-analysis': svg(
        times(5, (i) => {
            const y = 28 + i * 34;
            return line(`M20 ${y + 8} H300`, 'faint') + `<g class="stream s${i}">${times(4, (j) => box(24 + j * 76, y, 34 + ((i + j) % 3) * 8, 16, i === 2 && j === 1 ? 'alert' : '', 4))}</g>`;
        }) + line('M160 12 V188', 'scan')
    ),

    'penetration-testing-framework': svg([
        box(20, 24, 280, 152), line('M20 50 H300'), text(34, 41, 'target: test web app', 'start'),
        times(4, (i) => {
            const y = 66 + i * 28;
            return box(36, y, 14, 14, '', 3) + line(`M39 ${y + 7} l3 3 l6 -7`, `tick t${i}`)
                + text(62, y + 12, ['SQL injection', 'Cross-site scripting', 'Authentication', 'Report'][i], 'start')
                + line(`M222 ${y + 7} H282`, 'faint') + line(`M222 ${y + 7} H282`, `load t${i}`);
        })
    ].join('')),

    'student-management': svg([
        box(20, 20, 280, 160), line('M20 48 H300'), text(34, 39, 'student', 'start'), text(186, 39, 'grade', 'start'),
        times(4, (i) => {
            const y = 66 + i * 28;
            return `<circle cx="42" cy="${y + 4}" r="8"/>` + line(`M60 ${y + 4} h${70 + (i % 3) * 18}`)
                + box(186, y - 2, 96, 12, 'faint', 4) + box(186, y - 2, [78, 88, 62, 92][i], 12, `bar t${i}`, 4);
        })
    ].join('')),

    'file-automation': svg(
        times(3, (i) => {
            const x = 34 + i * 96;
            return `<g class="drop d${i}">${line(`M${x + 16} 22 h24 l10 10 v32 h-34 z`)}${text(x + 33, 54, ['.py', '.jpg', '.pdf'][i])}</g>`
                + line(`M${x} 124 h24 l8 8 h36 v46 h-68 z`) + text(x + 34, 162, ['code', 'photos', 'docs'][i]);
        })
    ),

    'library-system': svg([
        line('M24 96 H296 M24 180 H296'),
        times(2, (row) => times(11, (i) => {
            const h = 46 + ((i * 7 + row * 5) % 5) * 6;
            return box(32 + i * 23, (row ? 180 : 96) - h, 17, h, row === 0 && i === 6 ? 'hot borrow' : '', 2);
        }))
    ].join('')),

    'ecommerce-platform': svg([
        times(2, (row) => times(3, (i) => {
            const x = 22 + i * 62;
            const y = 24 + row * 82;
            return box(x, y, 50, 68) + box(x + 9, y + 9, 32, 28, 'faint', 4) + line(`M${x + 9} ${y + 48} h32 M${x + 9} ${y + 57} h20`);
        })),
        line('M222 62 h12 l12 56 h44 l10 -38 h-60'), '<circle cx="252" cy="134" r="6"/><circle cx="284" cy="134" r="6"/>',
        box(93, 33, 32, 28, 'hot to-cart', 4)
    ].join(''))
};
