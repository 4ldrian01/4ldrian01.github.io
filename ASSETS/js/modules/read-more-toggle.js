/**
 * ============================================================================
 * READ MORE TOGGLE MODULE - ReadMoreToggle.js
 * ============================================================================
 * 
 * PURPOSE:
 * Manages expandable/collapsible content in the About section.
 * Fully hides paragraphs beyond the second one and reveals them on demand with
 * smooth, modern transitions.
 * 
 * FEATURES:
 * - Automatically detects and hides third+ paragraphs
 * - Smooth expand/collapse animations
 * - Honors prefers-reduced-motion settings
 * - Button icon rotation indicator
 * - ARIA attributes for accessibility
 * - Smooth scroll to keep button in view when collapsing
 * 
 * BEHAVIOR:
 * - By default, shows first 2 paragraphs
 * - Third+ paragraphs remain completely hidden until expanded
 * - Click "Read More" to reveal the full content
 * - Click "Read Less" to collapse back
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * const readMore = new ReadMoreToggle();
 * readMore.init();
 * 
 * HTML REQUIREMENTS:
 * - .text-content container
 * - .text-paragraph elements (at least 3)
 * 
 * ============================================================================
 */

export class ReadMoreToggle {
    constructor() {
        this.container = document.querySelector('.text-content');
        this.paragraphs = [];
        this.hiddenParagraphs = [];
        this.button = null;
        this.isExpanded = false;
        this.motionQuery = typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        this.reduceMotion = this.motionQuery?.matches ?? false;
        this.setupMotionListener();
    }

    init() {
        if (!this.container) return;

        this.paragraphs = Array.from(this.container.querySelectorAll('.text-paragraph'));
        if (this.paragraphs.length < 3) return;

        this.hiddenParagraphs = this.paragraphs.slice(2);
        if (!this.hiddenParagraphs.length) return;

        this.hiddenParagraphs.forEach(paragraph => this.collapseParagraph(paragraph));

        this.createButton();
        this.attachEventListeners();
    }

    createButton() {
        this.button = document.createElement('button');
        this.button.className = 'read-more-btn';
        this.button.innerHTML = `
            <span class="btn-text">Read More</span>
            <i class="fas fa-chevron-down btn-icon"></i>
        `;
        this.button.setAttribute('aria-expanded', 'false');
        this.button.setAttribute('aria-label', 'Expand about section to read more');

        // Insert button after the last paragraph so the hidden text appears above it when revealed
        const lastParagraph = this.paragraphs[this.paragraphs.length - 1];
        lastParagraph.insertAdjacentElement('afterend', this.button);
    }

    attachEventListeners() {
        if (!this.button) return;

        this.button.addEventListener('click', () => {
            this.toggle();
        });
    }

    toggle() {
        this.isExpanded = !this.isExpanded;

        if (this.isExpanded) {
            this.expand();
        } else {
            this.collapse();
        }
    }

    expand() {
        this.hiddenParagraphs.forEach((paragraph, index) => {
            this.showParagraph(paragraph, index);
        });

        this.updateButtonState(true);
    }

    collapse() {
        this.hiddenParagraphs.forEach((paragraph) => {
            this.hideParagraph(paragraph);
        });

        this.updateButtonState(false);

        setTimeout(() => {
            this.button.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 200);
    }

    collapseParagraph(paragraph) {
        paragraph.classList.add('hidden-paragraph');
        paragraph.setAttribute('aria-hidden', 'true');
        paragraph.style.display = 'none';
    }

    showParagraph(paragraph, index) {
        if (this.reduceMotion) {
            paragraph.style.display = 'block';
            paragraph.style.opacity = '1';
            paragraph.style.transform = 'none';
            paragraph.style.transition = 'none';
            paragraph.setAttribute('aria-hidden', 'false');
            return;
        }

        paragraph.setAttribute('aria-hidden', 'false');
        paragraph.style.display = 'block';
        paragraph.style.opacity = '0';
        paragraph.style.transform = 'translateY(12px)';
        paragraph.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
        paragraph.style.transitionDelay = `${index * 70}ms`;

        requestAnimationFrame(() => {
            paragraph.style.opacity = '1';
            paragraph.style.transform = 'translateY(0)';
        });
    }

    hideParagraph(paragraph) {
        if (this.reduceMotion) {
            paragraph.style.opacity = '1';
            paragraph.style.transform = 'none';
            paragraph.style.display = 'none';
            paragraph.setAttribute('aria-hidden', 'true');
            return;
        }

        paragraph.setAttribute('aria-hidden', 'true');
        paragraph.style.transitionDelay = '0ms';
        paragraph.style.opacity = '0';
        paragraph.style.transform = 'translateY(12px)';

        setTimeout(() => {
            paragraph.style.display = 'none';
        }, 350);
    }

    updateButtonState(isExpanded) {
        const btnText = this.button.querySelector('.btn-text');
        const icon = this.button.querySelector('.btn-icon');

        btnText.textContent = isExpanded ? 'Read Less' : 'Read More';
        icon.style.transform = isExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
        this.button.setAttribute('aria-expanded', String(isExpanded));
        this.button.setAttribute('aria-label', isExpanded ? 'Collapse about section' : 'Expand about section to read more');
    }

    setupMotionListener() {
        if (!this.motionQuery) return;

        const updatePreference = (event) => {
            this.reduceMotion = event.matches;
        };

        if (this.motionQuery.addEventListener) {
            this.motionQuery.addEventListener('change', updatePreference);
        } else if (this.motionQuery.addListener) {
            this.motionQuery.addListener(updatePreference);
        }
    }

    /**
     * Cleanup method for proper resource disposal
     * Removes dynamically created button
     * 
     * @public
     * @returns {void}
     */
    cleanup() {
        if (this.button?.parentNode) {
            this.button.parentNode.removeChild(this.button);
            this.button = null;
        }
        // Reset paragraph visibility
        this.hiddenParagraphs.forEach(paragraph => {
            paragraph.style.display = '';
            paragraph.style.opacity = '';
            paragraph.style.transform = '';
            paragraph.style.transition = '';
            paragraph.classList.remove('hidden-paragraph');
            paragraph.removeAttribute('aria-hidden');
        });
    }
}
