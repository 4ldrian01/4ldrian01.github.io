/** Hero network: each device answers one question, with a packet travelling the real route to it. */
import { PROFILE, CERTIFICATES } from './data/profile.js';
import { discover } from './secrets.js';
const SVG = 'http://www.w3.org/2000/svg';
const still = matchMedia('(prefers-reduced-motion: reduce)');

const POINT = { you: [70, 112], r1: [216, 112], fw: [374, 112], sw1: [524, 112], srv: [144, 248], pc: [334, 248], ap: [514, 248] };
const CHAIN = ['you', 'r1', 'fw', 'sw1'];
const BUS_Y = 186;

const ANSWERS = {
    r1: { text: `Yes. I am open to work, and I usually reply ${PROFILE.replyTime}.`, tags: ['Internship', 'Freelance'], href: '#contact', label: 'Write to me' },
    fw: { text: 'A traffic analysis tool and a penetration testing framework. Both are still in progress.', tags: ['Wireshark', 'Scapy', 'Nmap', 'Metasploit'], href: '#work', label: 'See security projects', filter: 'infra' },
    sw1: { text: 'A campus network design, built with Cisco tools and documented.', tags: ['VLANs', 'Firewall rules', 'Wireless'], href: '#work', label: 'See the network design', filter: 'infra' },
    srv: { text: 'Scripts, desktop tools, console apps and database websites.', tags: ['Python', 'C++', 'Java', 'PHP', 'JavaScript'], href: '#tools', label: 'Browse my tools' },
    pc: { text: `A ${PROFILE.year} ${PROFILE.program} student looking for a networking and systems internship.`, tags: ['WMSU', 'Zamboanga City'], href: '#about', label: 'Read about me' },
    ap: { text: `Completed courses: ${CERTIFICATES.length}. Verifiable online: ${CERTIFICATES.filter((c) => c.verify).length}.`, tags: CERTIFICATES.map((c) => c.short), href: '#certificates', label: 'Check the certificates' }
};

const routeTo = (node) => (CHAIN.includes(node) ? CHAIN.slice(0, CHAIN.indexOf(node) + 1) : [...CHAIN, node]);
const linksOn = (route) => route.slice(1).map((node, i) => `${route[i]}-${node}`);

/** Turns a route into points that follow the drawn cables, including the bends under the switch. */
function pointsOn(route) {
    return route.flatMap((node, i) => {
        const [x, y] = POINT[node];
        const bends = route[i - 1] === 'sw1' && x !== POINT.sw1[0] ? [[POINT.sw1[0], BUS_Y], [x, BUS_Y]] : [];
        return [...bends, [x, y]];
    });
}

function travel(layer, points, className, duration) {
    const dot = document.createElementNS(SVG, 'circle');
    dot.setAttribute('r', className === 'ambient' ? '3' : '7');
    dot.setAttribute('class', `packet ${className}`);
    layer.append(dot);
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let walked = 0;
    const frames = points.map(([x, y], i) => {
        if (i) walked += lengths[i - 1];
        return { transform: `translate(${x}px, ${y}px)`, offset: i === points.length - 1 ? 1 : walked / total };
    });
    const animation = dot.animate(frames, { duration, fill: 'forwards' });
    return { done: animation.finished.then(() => true, () => false), remove: () => dot.remove() };
}

export function initNetwork(lab) {
    if (!lab) return;
    const layer = lab.querySelector('.net-packets');
    const nodes = [...lab.querySelectorAll('.node')];
    const links = [...lab.querySelectorAll('[data-link]')];
    const route = lab.querySelector('#labRouteName');
    const hops = lab.querySelector('#labHops');
    const tagList = lab.querySelector('#labTags');
    const count = lab.querySelector('#labCount');
    const done = lab.querySelector('#labDone');
    const seen = new Set();
    const answer = lab.querySelector('#labAnswer');
    const go = lab.querySelector('#labGo');
    let request = 0;
    let current = null;
    let visible = false;

    const reveal = () => lab.querySelector('.console').scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });

    const clear = () => {
        request += 1;
        current?.remove();
        current = null;
        go.hidden = true;
        done.hidden = true;
        tagList.replaceChildren();
        lab.dataset.state = '';
        nodes.forEach((node) => { node.classList.remove('is-hint', 'is-target', 'is-blocking'); node.setAttribute('aria-pressed', 'false'); });
        links.forEach((link) => link.classList.remove('is-live'));
    };

    const items = (values) => values.map((value) => Object.assign(document.createElement('li'), { textContent: value }));

    /** Runs one leg of a journey. Resolves false if a newer request replaced this one. */
    async function leg(points, className) {
        const mine = request;
        if (!still.matches) {
            current = travel(layer, points, className, 55 * points.length);
            await current.done;
            if (mine !== request) return false;
            current.remove();
        }
        return true;
    }

    /** Sends a request along `path`; calls `arrive` at the far end, then `back` once a reply is home. */
    async function send(path, arrive, back) {
        linksOn(path).forEach((name) => lab.querySelector(`[data-link="${name}"]`).classList.add('is-live'));
        const names = path.map((n) => (n === 'you' ? 'You' : n.toUpperCase()));
        route.textContent = 'Route';
        hops.replaceChildren(...items(names));
        answer.textContent = 'Sending\u2026';
        const points = pointsOn(path);
        if (!(await leg(points, 'request'))) return;
        arrive();
        if (!back) return; // refused: nothing comes home
        back();
        await leg([...points].reverse(), 'reply');
    }

    // Asking faster than a firewall allows gets you rate limited, as a real one would
    const recent = [];
    let lockedUntil = 0;
    function limit() {
        clear();
        recent.length = 0;
        lockedUntil = performance.now() + 2500;
        lab.dataset.state = 'blocked';
        nodes.find((n) => n.dataset.node === 'fw').classList.add('is-blocking');
        route.textContent = 'Rate limited at FW';
        hops.replaceChildren(...items(['You', 'R1', 'FW']));
        answer.textContent = 'Too many requests in a few seconds, so the firewall slows you down (like an HTTP 429). Wait a moment, then ask again.';
        suggest();
        discover('ratelimit', 'The firewall rate limited you.');
    }

    function ask(node) {
        const now = performance.now();
        if (now < lockedUntil) return;
        recent.push(now);
        while (recent[0] < now - 4000) recent.shift();
        if (recent.length >= 8) return limit();
        const name = node.dataset.node;
        const { text, tags, href, label, filter } = ANSWERS[name];
        clear();
        node.setAttribute('aria-pressed', 'true');
        send(routeTo(name), () => node.classList.add('is-target'), () => {
            lab.dataset.state = 'ok';
            route.textContent = 'Reply received';
            answer.textContent = text;
            tagList.replaceChildren(...items(tags));
            go.textContent = label;
            go.setAttribute('href', href);
            go.dataset.filter = filter ?? 'all';
            go.hidden = false;
            seen.add(name);
            node.classList.add('is-seen');
            count.textContent = `${seen.size} of ${nodes.length} checked`;
            lab.style.setProperty('--done', seen.size / nodes.length);
            done.hidden = seen.size < nodes.length;
            suggest();
            reveal();
        });
    }

    const suggest = () => nodes.find((node) => !seen.has(node.dataset.node))?.classList.add('is-hint');

    nodes.forEach((node) => {
        node.addEventListener('click', () => ask(node));
        node.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            ask(node);
        });
    });

    lab.querySelector('#labTelnet').addEventListener('click', () => {
        clear();
        send(['you', 'r1', 'fw'], () => {
            lab.dataset.state = 'blocked';
            nodes.find((n) => n.dataset.node === 'fw').classList.add('is-blocking');
            route.textContent = 'Blocked at FW';
            answer.textContent = 'Telnet (port 23) sends passwords as plain text, so the firewall rule drops it. Use SSH instead.';
            suggest();
            discover('telnet', 'Telnet is blocked on purpose.');
            reveal();
        });
    });

    // A link to a filtered view also presses that filter in the Work section
    go.addEventListener('click', () => {
        if (go.getAttribute('href') === '#work') document.querySelector(`.filter[data-filter="${go.dataset.filter}"]`)?.click();
    });

    // Quiet background traffic, only while the diagram is on screen
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(lab);
    const ends = ['srv', 'pc', 'ap'];
    let turn = 0;

    // Konami code: a burst of traffic
    document.addEventListener('lab:storm', () => {
        lab.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
        if (still.matches) return;
        let n = 0;
        const burst = setInterval(() => {
            const packet = travel(layer, pointsOn(routeTo(ends[n % ends.length])), 'ambient', 1400);
            packet.done.then(packet.remove);
            if (++n >= 24) clearInterval(burst);
        }, 110);
    });
    setInterval(() => {
        if (!visible || document.hidden || still.matches) return;
        const packet = travel(layer, pointsOn(routeTo(ends[turn++ % ends.length])), 'ambient', 2600);
        packet.done.then(packet.remove);
    }, 1400);
}
