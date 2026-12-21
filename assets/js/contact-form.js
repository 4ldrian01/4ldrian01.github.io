/**
 * Contact form. Everything here runs in the visitor's browser, so it stops mistakes and simple
 * bots but can be bypassed: real spam protection has to be switched on in the Web3Forms dashboard.
 * All messages are written with textContent (the page enforces Trusted Types).
 */
const DRAFT_KEY = 'contactDraft';
const SENT_KEY = 'contactSent';
const COOLDOWN_MS = 30000;
const DAILY_LIMIT = 5;
const DAY_MS = 86400000;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 2;
const messages = {
    name: 'Enter your name (at least 2 characters).',
    email: 'Enter a valid email address, such as name@example.com.',
    subject: 'Enter a subject (at least 3 characters).',
    message: 'Write at least 10 characters.'
};

const wordsIn = (value) => value.match(/\S+/g)?.length ?? 0;
/** Cuts text after its nth word, keeping the line breaks before that point. */
const firstWords = (value, n) => value.match(new RegExp(`^\\s*(?:\\S+\\s*){0,${n - 1}}\\S+`))?.[0] ?? value;
/** Removes control characters; single-line fields also lose line breaks. */
const clean = (value, multiline) => value
    .replace(multiline ? /[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g : /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]+/g, multiline ? '' : ' ')
    .trim();

/** Times of messages sent from this browser in the last day. */
const recentSends = () => {
    try {
        const list = JSON.parse(localStorage.getItem(SENT_KEY));
        return Array.isArray(list) ? list.filter((time) => Date.now() - time < DAY_MS) : [];
    } catch { return []; }
};

export function initContactForm(form) {
    if (!form) return;
    const fields = ['name', 'email', 'subject', 'message'].map((id) => form.querySelector(`#${id}`));
    const button = form.querySelector('[type="submit"]');
    const label = button.querySelector('span');
    const status = form.querySelector('#formStatus');
    let startedAt = 0;
    let sentThisVisit = [];
    form.noValidate = true;

    const say = (text, type = '') => {
        status.textContent = text;
        status.dataset.type = type;
    };

    const check = (field) => {
        const value = field.value.trim();
        const tooShort = field.minLength > 0 && value.length < field.minLength;
        const badEmail = field.type === 'email' && !/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i.test(value);
        const ok = value !== '' && !tooShort && !badEmail;
        const error = form.querySelector(`#${field.id}-error`);
        error.textContent = ok ? '' : messages[field.id];
        error.hidden = ok;
        field.setAttribute('aria-invalid', String(!ok));
        return ok;
    };

    fields.forEach((field) => field.addEventListener('input', () => { if (status.textContent) say(''); }));

    // Word limits: fields with data-max-words get a live counter and cannot go past it
    const counters = fields.filter((field) => field.dataset.maxWords).map((field) => {
        const max = Number(field.dataset.maxWords);
        const output = form.querySelector(`#${field.id}-count`);
        let previous = '';
        const show = () => {
            const used = wordsIn(field.value);
            // Nothing to count until the visitor types something
            output.textContent = field.value.trim() ? `${used} / ${max} words` : '';
            output.classList.toggle('is-full', used >= max);
        };
        field.addEventListener('input', (event) => {
            if (wordsIn(field.value) > max) {
                // A paste is shortened; typing one word too many is simply undone
                const pasted = /Paste|Drop|Replacement/.test(event.inputType ?? '');
                const caret = Math.max(0, field.selectionStart - (field.value.length - previous.length));
                field.value = pasted || !previous ? firstWords(field.value, max) : previous;
                if (!pasted && previous) field.setSelectionRange(caret, caret);
                say(`The ${field.id} is limited to ${max} words.`, 'error');
            }
            previous = field.value;
            show();
        });
        return () => {
            if (wordsIn(field.value) > max) field.value = firstWords(field.value, max);
            previous = field.value;
            show();
        };
    });
    const recount = () => counters.forEach((update) => update());

    // Keep a draft for this tab only, so an accidental reload loses nothing
    try {
        const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
        fields.forEach((field) => { if (typeof draft[field.id] === 'string') field.value = draft[field.id].slice(0, field.maxLength); });
    } catch { /* storage blocked or draft unreadable */ }
    recount();

    const draftNote = form.querySelector('#draftNote');
    const sent = form.querySelector('#sent');
    draftNote.hidden = !fields.some((field) => field.value);
    form.querySelector('#draftClear').addEventListener('click', () => {
        form.reset();
        fields.forEach((field) => { field.removeAttribute('aria-invalid'); field.dispatchEvent(new Event('input')); });
        form.querySelectorAll('.field-error').forEach((error) => { error.hidden = true; });
        try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
        startedAt = 0; // clearing is not typing
        draftNote.hidden = true;
        fields[0].focus();
    });
    form.addEventListener('input', () => { sent.hidden = true; });

    fields.forEach((field) => {
        field.addEventListener('input', () => {
            startedAt ||= Date.now();
            if (field.getAttribute('aria-invalid') === 'true') check(field);
            try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(fields.map((f) => [f.id, f.value])))); } catch { /* storage blocked */ }
        });
        field.addEventListener('blur', () => { if (field.value) check(field); });
    });

    // Ctrl+Enter (Cmd+Enter on a Mac) sends from the message box
    fields[3].addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (button.disabled) return;
        const invalid = fields.filter((field) => !check(field));
        if (invalid.length) {
            say(`Check ${invalid.length === 1 ? 'the highlighted field' : `the ${invalid.length} highlighted fields`}.`, 'error');
            invalid[0].focus();
            return;
        }
        if (form.elements.botcheck.checked) return;
        const [name, email, subject, message] = fields.map((field) => clean(field.value, field.tagName === 'TEXTAREA'));
        if ((`${name} ${subject} ${message}`.match(/(?:https?:\/\/|www\.)/gi)?.length ?? 0) > MAX_LINKS) {
            say(`Please include no more than ${MAX_LINKS} links.`, 'error');
            return;
        }
        // Bots submit instantly; people who autofill just need a second attempt
        if (startedAt && Date.now() - startedAt < MIN_FILL_MS) {
            say('That was very quick. Check your message and send it again.', 'error');
            return;
        }
        const sends = [...new Set([...recentSends(), ...sentThisVisit])];
        if (sends.length >= DAILY_LIMIT) {
            say('You have reached today\u2019s limit for this form. Please email me directly.', 'error');
            return;
        }
        if (sends.some((time) => Date.now() - time < COOLDOWN_MS)) {
            say('Please wait half a minute before sending another message.', 'error');
            return;
        }

        button.disabled = true;
        label.textContent = 'Sending\u2026';
        say('');
        const timeout = new AbortController();
        const timer = setTimeout(() => timeout.abort(), 20000);
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                // `email` becomes the reply-to address of the message that arrives
                body: JSON.stringify({ access_key: form.elements.access_key.value, from_name: name, name, email, subject: `Portfolio: ${subject}`, message }),
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                signal: timeout.signal
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error('rejected');
            sentThisVisit.push(Date.now());
            try { localStorage.setItem(SENT_KEY, JSON.stringify([...recentSends(), sentThisVisit.at(-1)])); } catch { /* storage blocked */ }
            form.reset();
            startedAt = 0;
            fields.forEach((field) => field.removeAttribute('aria-invalid'));
            recount();
            try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ }
            draftNote.hidden = true;
            form.querySelector('#sentTo').textContent = email;
            sent.hidden = false;
            sent.focus();
        } catch {
            say('The message was not sent. Your text is still here: try again, or email me directly.', 'error');
        } finally {
            clearTimeout(timer);
            button.disabled = false;
            label.textContent = 'Send message';
        }
    });
}
