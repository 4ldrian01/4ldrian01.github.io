/**
 * Hidden things to find. Each one is a small lesson or a shortcut that matches the work on this
 * page, and finding one never blocks anything. Nothing about them shows until the first is found.
 */
import { toast } from './toast.js';

const KEY = 'secretsFound';

/** What each secret is, and a nudge toward it (shown only when the visitor asks for a hint). */
export const SECRETS = {
    telnet: { hint: 'The dashed button in the network panel does something a firewall should not allow.' },
    ratelimit: { hint: 'Firewalls slow down anyone who asks too fast. Try asking the network panel faster.' },
    ping: { hint: 'The search menu (Ctrl+K) understands a few network commands.' },
    sudo: { hint: 'In the search menu, administrators have a word for getting what they want.' },
    konami: { hint: 'A famous 1986 cheat code works on this page. Keep your hands on the arrow keys.' }
};
export const TOTAL = Object.keys(SECRETS).length;

const read = () => {
    try { return new Set(JSON.parse(localStorage.getItem(KEY)) ?? []); } catch { return new Set(); }
};

export const foundCount = () => read().size;

export function nextHint() {
    const found = read();
    const id = Object.keys(SECRETS).find((key) => !found.has(key));
    return id ? SECRETS[id].hint : 'You found them all.';
}

/** Records a find once. Returns true the first time only. */
export function discover(id, line) {
    const found = read();
    if (found.has(id)) return false;
    found.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch { /* storage blocked */ }
    toast(found.size === TOTAL
        ? `All ${TOTAL} secrets found. You read closely, which is what I would want in a teammate. Say hello?`
        : `Secret ${found.size} of ${TOTAL}: ${line}`, 6500);
    return true;
}

/** For people who open the developer tools: a greeting, and the start of the trail. */
export function greetDevelopers(email) {
    const big = 'font: 700 18px system-ui; color: #ff7d5f';
    console.log('%cHello, curious one.', big);
    console.log(`You opened the developer tools, so you probably read code for fun. This site is plain HTML, CSS and JavaScript with no framework, and it hides ${TOTAL} secrets.\nFirst hint: press Ctrl+K and type "sudo".\nIf you are hiring: ${email}`);
}
