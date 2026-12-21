/**
 * Facts that appear in more than one place. Change them here, then run `npm run build`.
 */
export const PROFILE = {
    email: 'aldriansahid30@gmail.com',
    phone: '+63 955 800 1142',
    school: 'Western Mindanao State University',
    program: 'BS Information Technology',
    year: '4th year',
    replyTime: 'within 24 hours'
};

/** Newest first. `verify` is a public proof link; use `code` when the issuer gives only a number. */
/** Empty cards after the real certificates, clearly labelled. Set to 0 to remove them. */
export const CERTIFICATE_SLOTS = 3;

export const CERTIFICATES = [
    {
        title: 'Internet of Things (IoT) Online Course',
        short: 'IoT',
        issuer: 'Udemy',
        date: '2026-01-15',
        image: 'assets/images/certificates/internet-of-things.webp',
        verify: 'https://ude.my/UC-c1399ab3-cea3-48cf-a2fa-51876b55d2af'
    },
    {
        title: 'Machine Learning & Artificial Intelligence Beginners Course',
        short: 'Machine learning and AI',
        issuer: 'Udemy',
        date: '2025-12-20',
        image: 'assets/images/certificates/machine-learning-ai-beginners.webp',
        verify: 'https://ude.my/UC-16948c0a-056f-4761-9573-4acbda5cccf1'
    },
    {
        title: 'Introduction to the Computer Networking',
        short: 'Networking',
        issuer: 'Simplilearn SkillUp',
        date: '2025-06-25',
        image: 'assets/images/certificates/networking-simplilearn.webp',
        code: '8516570'
    }
];
