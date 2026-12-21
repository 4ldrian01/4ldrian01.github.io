/**
 * The site's tabs, in page order. The build makes the header, the phone menu, the search menu and the
 * page order from this list. To add a tab: add a line here and create src/components/<file>.html.
 */
export const SECTIONS = [
    { id: 'work', label: 'Work', file: '03-work' },
    { id: 'tools', label: 'Tools', file: '04-tools' },
    { id: 'certificates', label: 'Certificates', file: '05-certificates' },
    { id: 'about', label: 'About', file: '06-about' },
    { id: 'contact', label: 'Contact', file: '07-contact' }
];

/** Project filter buttons. Every project's `filter` must be one of these keys. */
export const FILTERS = [['all', 'All'], ['infra', 'Networks and security'], ['web', 'Web'], ['code', 'Python and C++']];
