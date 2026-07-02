/**
 * ============================================================================
 * HAMBURGER MENU MODULE - HamburgerMenu.js
 * ============================================================================
 * 
 * PURPOSE:
 * Manages mobile navigation menu with full-screen overlay.
 * Provides complete keyboard accessibility and proper focus management.
 * 
 * FEATURES:
 * - Full-screen overlay navigation for mobile
 * - Scroll lock when menu is open
 * - Click-outside-to-close functionality
 * - Keyboard navigation (Tab, Escape, Arrow keys)
 * - Focus trapping within open menu
 * - Smooth animations and transitions
 * - Background blur effect
 * 
 * ACCESSIBILITY:
 * - ARIA attributes for screen readers
 * - Keyboard focus management
 * - Focus restoration when closing
 * - ESC key to close
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * const hamburgerMenu = new HamburgerMenu();
 * hamburgerMenu.init();
 * 
 * ============================================================================
 */

export class HamburgerMenu {
    constructor() {
        this.mobileMenu = document.querySelector('.mobile-menu');
        this.toggle = document.querySelector('.mobile-menu__toggle');
        this.closeBtn = document.querySelector('.mobile-menu__close');
        this.menuContainer = document.querySelector('.mobile-menu__container');
        this.menuLinks = document.querySelectorAll('.mobile-menu__link');
        this.currentFocusIndex = -1;
        this.currentSection = '';
    }

    init() {
        if (!this.mobileMenu || !this.toggle || !this.menuContainer) {
            return;
        }

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.toggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleMenu();
        }, { passive: false });

        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeMenu();
            }, { passive: false });
        }

        // Close when clicking overlay background - use passive listener
        this.mobileMenu.addEventListener('click', (e) => {
            if (e.target === this.mobileMenu) {
                e.preventDefault();
                this.closeMenu();
            }
        });

        this.menuContainer.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        /**
         * Half-height menu click-to-close handler
         * Closes menu when clicking page content exposed below menu container
         * Mobile: 55vh container, Tablet: 50vh container
         */
        document.addEventListener('click', (e) => {
            if (!this.mobileMenu.classList.contains('active')) return;
            
            const isClickInsideMenu = this.menuContainer.contains(e.target);
            const isClickOnToggle = this.toggle.contains(e.target);
            const isClickOnCloseBtn = this.closeBtn && this.closeBtn.contains(e.target);
            
            if (!isClickInsideMenu && !isClickOnToggle && !isClickOnCloseBtn) {
                this.closeMenu();
            }
        }, { passive: true });

        // Keyboard navigation for mobile menu
        document.addEventListener('keydown', (e) => {
            if (!this.mobileMenu.classList.contains('active')) return;

            switch (e.key) {
                case 'Escape':
                    e.preventDefault();
                    this.closeMenu();
                    this.toggle.focus(); // Return focus to toggle button
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.focusNextLink();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.focusPreviousLink();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.focusFirstLink();
                    break;
                case 'End':
                    e.preventDefault();
                    this.focusLastLink();
                    break;
                case 'Tab':
                    // Trap focus within menu
                    this.handleTabKey(e);
                    break;
            }
        });

        this.menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Let ScrollManager own active state; avoid manual active toggles to prevent stale highlights
                setTimeout(() => this.closeMenu(), 120);
            });
        });

        // Close on window resize when switching to desktop
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (window.innerWidth > 1023 && this.mobileMenu.classList.contains('active')) {
                    this.closeMenu();
                }
            }, 250);
        });
    }

    // Keyboard navigation
    focusNextLink() {
        this.currentFocusIndex = (this.currentFocusIndex + 1) % this.menuLinks.length;
        this.menuLinks[this.currentFocusIndex].focus();
    }

    focusPreviousLink() {
        this.currentFocusIndex = this.currentFocusIndex <= 0 
            ? this.menuLinks.length - 1 
            : this.currentFocusIndex - 1;
        this.menuLinks[this.currentFocusIndex].focus();
    }

    focusFirstLink() {
        this.currentFocusIndex = 0;
        this.menuLinks[this.currentFocusIndex].focus();
    }

    focusLastLink() {
        this.currentFocusIndex = this.menuLinks.length - 1;
        this.menuLinks[this.currentFocusIndex].focus();
    }

    handleTabKey(e) {
        const focusableElements = this.menuContainer.querySelectorAll(
            'button, a[href], [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            // Shift + Tab: go backwards
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab: go forwards
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    toggleMenu() {
        const isExpanded = this.toggle.getAttribute('aria-expanded') === 'true';
        const nextState = !isExpanded;

        this.toggle.setAttribute('aria-expanded', String(nextState));
        this.mobileMenu.classList.toggle('active', nextState);
        
        // Background remains scrollable (no body scroll lock)
        if (nextState) {
            document.body.classList.add('menu-open');
            this.currentFocusIndex = 0;
            setTimeout(() => this.menuLinks[0]?.focus(), 200);
        } else {
            document.body.classList.remove('menu-open');
            this.currentFocusIndex = -1;
        }
    }

    closeMenu() {
        if (!this.mobileMenu.classList.contains('active')) return;

        this.toggle.setAttribute('aria-expanded', 'false');
        this.mobileMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
        this.currentFocusIndex = -1;
    }

    /**
     * Cleanup method for proper resource disposal
     * @public
     * @returns {void}
     */
    cleanup() {
        // Ensure menu is closed
        if (this.mobileMenu?.classList.contains('active')) {
            this.closeMenu();
        }
        document.body.classList.remove('menu-open');
    }
}
