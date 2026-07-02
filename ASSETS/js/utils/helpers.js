/**
 * Utility Helper Functions
 * Contains reusable utility functions for the portfolio
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 */

let pageScrollLockCount = 0;
let pageScrollLockState = null;

/**
 * Debounce function - delays execution until after wait period
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Throttle function - limits execution to once per limit period
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit time in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit) => {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

/**
 * Check if element is in viewport
 * @param {Element} element - DOM element to check
 * @param {number} offset - Offset from viewport edge
 * @returns {boolean}
 */
export const isInViewport = (element, offset = 0) => {
    const rect = element.getBoundingClientRect();
    return (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) - offset &&
        rect.bottom >= offset
    );
};

/**
 * Locks page scrolling with reference counting so multiple overlays can coexist safely.
 * @returns {void}
 */
export const lockPageScroll = () => {
    if (typeof document === 'undefined') return;

    if (pageScrollLockCount === 0) {
        pageScrollLockState = {
            bodyOverflow: document.body.style.overflow,
            htmlOverflow: document.documentElement.style.overflow,
            bodyPaddingRight: document.body.style.paddingRight
        };
    }

    pageScrollLockCount += 1;
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
};

/**
 * Unlocks page scrolling when the final overlay closes.
 * @returns {void}
 */
export const unlockPageScroll = () => {
    if (typeof document === 'undefined') return;

    pageScrollLockCount = Math.max(0, pageScrollLockCount - 1);

    if (pageScrollLockCount > 0) {
        return;
    }

    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');

    if (pageScrollLockState) {
        document.body.style.overflow = pageScrollLockState.bodyOverflow;
        document.documentElement.style.overflow = pageScrollLockState.htmlOverflow;
        document.body.style.paddingRight = pageScrollLockState.bodyPaddingRight;
        pageScrollLockState = null;
    } else {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        document.body.style.paddingRight = '';
    }
};

/**
 * Forces the scroll lock state back to normal.
 * Useful on startup and page restore.
 * @returns {void}
 */
export const resetPageScrollLock = () => {
    if (typeof document === 'undefined') return;

    pageScrollLockCount = 0;
    pageScrollLockState = null;
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    document.body.style.paddingRight = '';
};