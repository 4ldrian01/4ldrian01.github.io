/**
 * Scroll Manager Module
 * Handles scroll-based interactions including sticky header and active nav
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 */

export class ScrollManager {
    constructor() {
        this.header = document.querySelector('header');
        this.sections = null;
        this.navLinks = null;
        this.mobileNavLinks = null;
        this.lastScrollY = 0;
        this.ticking = false;
        
        /** @type {string} SINGLE SOURCE OF TRUTH for current active section */
        this.activeSection = '';
        
        /** @type {boolean} Flag to prevent scroll updates during programmatic scroll */
        this.isScrollingProgrammatically = false;
        this.scrollTimeout = null;

        // Bind handlers once to allow removal during cleanup
        this.boundHandleScroll = this.handleScroll.bind(this);
        this.boundHandleResize = this.handleResize.bind(this);
        this.boundHandleNavClick = this.handleNavClick.bind(this);
        this.boundHandleHashChange = this.handleHashChange.bind(this);
    }

    init() {
        // Cache DOM queries for performance
        this.sections = document.querySelectorAll('section[id]');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.mobileNavLinks = document.querySelectorAll('.mobile-menu__link');

        // Guard clause: If no sections found, cannot continue
        if (!this.sections || this.sections.length === 0) {
            return;
        }

        // Set initial active section based on URL hash or default to first section
        const hash = window.location.hash;
        if (hash && hash.length > 1) {
            const sectionId = hash.substring(1);
            // Verify the section exists
            if (document.getElementById(sectionId)) {
                this.activeSection = sectionId;
            } else {
                this.activeSection = this.sections[0].id;
            }
        } else {
            this.activeSection = this.sections[0].id;
        }

        // Debounced resize handler
        this.debouncedResize = this.debounce(this.boundHandleResize, 150);

        // Set up scroll/resize listeners
        window.addEventListener('scroll', this.boundHandleScroll, { passive: true });
        window.addEventListener('resize', this.debouncedResize, { passive: true });

        // Listen for hash changes (browser back/forward, manual URL change)
        window.addEventListener('hashchange', this.boundHandleHashChange, false);

        // Bind nav click handlers
        this.bindNavClicks();

        // Initial state
        this.updateStickyHeader();
        this.updateActiveNav();

        // Handle initial hash on page load (scroll to section if hash exists)
        requestAnimationFrame(() => {
            if (window.location.hash) {
                this.handleHashChange();
            }
        });
    }

    handleScroll() {
        this.lastScrollY = window.scrollY;
        if (!this.ticking) {
            requestAnimationFrame(() => {
                this.updateStickyHeader();
                
                // Update active section based on scroll position (unless programmatically scrolling)
                if (!this.isScrollingProgrammatically) {
                    this.updateActiveSectionFromScroll();
                }
                
                this.ticking = false;
            });
            this.ticking = true;
        }
    }

    handleResize() {
        this.updateStickyHeader();
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    updateStickyHeader() {
        // Handle sticky header
        if (this.header) {
            this.header.classList.toggle('sticky-header', this.lastScrollY > 100);
        }
    }

    /**
     * Determines which section is currently in view based on scroll position.
     * Uses a top-down approach with header offset compensation.
     * This is a simpler, more reliable method than IntersectionObserver for scroll-spy.
     * 
     * @private
     * @returns {void}
     */
    updateActiveSectionFromScroll() {
        if (!this.sections || this.sections.length === 0) return;

        // Get header height for offset calculation
        const headerHeight = this.header ? this.header.offsetHeight : 80;
        
        // Activation point: header + 100px buffer
        // A section becomes "active" when its top reaches this point
        const activationOffset = headerHeight + 100;
        const scrollPosition = window.scrollY + activationOffset;
        
        let newActiveSection = this.sections[0].id; // Default to first section

        // Find which section the scroll position is currently within
        for (let i = 0; i < this.sections.length; i++) {
            const section = this.sections[i];
            const sectionTop = section.offsetTop;
            
            // If we've scrolled past this section's top, it's a candidate
            if (scrollPosition >= sectionTop) {
                newActiveSection = section.id;
            }
        }

        // Only update if section changed (prevents excessive DOM manipulation)
        if (newActiveSection !== this.activeSection) {
            this.activeSection = newActiveSection;
            this.updateActiveNav();
            
            // Update URL hash without triggering scroll
            if (window.history.replaceState) {
                window.history.replaceState(null, null, `#${newActiveSection}`);
            }
        }
    }

    /**
     * Updates the active state of navigation links based on current section.
     * SINGLE SOURCE OF TRUTH: Uses only this.activeSection
     * 
     * @private
     * @returns {void}
     */
    updateActiveNav() {
        // Use ONLY this.activeSection as the source of truth
        if (!this.activeSection) {
            // Fallback to first section if not set
            if (this.sections && this.sections.length > 0) {
                this.activeSection = this.sections[0].id;
            } else {
                return;
            }
        }

        const targetHash = `#${this.activeSection}`;

        // Update desktop navigation links
        if (this.navLinks && this.navLinks.length > 0) {
            this.navLinks.forEach(link => {
                const linkHref = link.getAttribute('href');
                const shouldBeActive = linkHref === targetHash;
                
                // Remove active from all, add to matching
                link.classList.remove('active');
                if (shouldBeActive) {
                    link.classList.add('active');
                }
            });
        }

        // Update mobile navigation links
        if (this.mobileNavLinks && this.mobileNavLinks.length > 0) {
            this.mobileNavLinks.forEach(link => {
                const linkHref = link.getAttribute('href');
                const shouldBeActive = linkHref === targetHash;
                
                link.classList.remove('active');
                if (shouldBeActive) {
                    link.classList.add('active');
                }
            });
        }
    }

    bindNavClicks() {
        // Include logo link for consistent scroll behavior
        const logoLink = document.querySelector('.logo[href="#home"]');
        
        const combinedLinks = [
            ...(this.navLinks || []),
            ...(this.mobileNavLinks || []),
            ...(logoLink ? [logoLink] : [])
        ];

        combinedLinks.forEach(link => {
            link.addEventListener('click', this.boundHandleNavClick);
        });
    }

    /**
     * Handles navigation link clicks with smooth scroll behavior.
     * Immediately updates active state, then scrolls to section.
     * 
     * @private
     * @param {Event} event - Click event from navigation link
     * @returns {void}
     */
    handleNavClick(event) {
        const href = event.currentTarget.getAttribute('href');
        if (!href || !href.startsWith('#')) {
            return;
        }

        event.preventDefault();

        const sectionId = href.substring(1);
        const targetSection = document.getElementById(sectionId);
        
        if (!targetSection) {
            return;
        }

        // IMMEDIATELY update active section (SINGLE SOURCE OF TRUTH)
        this.activeSection = sectionId;
        this.updateActiveNav();
        
        // Update URL hash
        if (window.history.replaceState) {
            window.history.replaceState(null, null, href);
        }
        
        // Disable scroll-based updates during animation
        this.isScrollingProgrammatically = true;
        
        if (this.scrollTimeout) {
            clearTimeout(this.scrollTimeout);
        }
        
        // Calculate scroll position with header offset
        const headerOffset = this.header ? this.header.offsetHeight + 20 : 100;
        const elementPosition = targetSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        // Perform smooth scroll
        window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: 'smooth'
        });
        
        // Re-enable scroll-based updates after animation completes
        this.scrollTimeout = setTimeout(() => {
            this.isScrollingProgrammatically = false;
        }, 1000);
    }

    /**
     * Handle hash changes from URL (page refresh, browser back/forward, manual edit)
     * Scrolls to section and updates active state
     */
    handleHashChange() {
        const hash = window.location.hash;
        
        if (hash && hash.length > 1) {
            const sectionId = hash.substring(1);
            const targetSection = document.getElementById(sectionId);
            
            if (targetSection) {
                // Update active section (SINGLE SOURCE OF TRUTH)
                this.activeSection = sectionId;
                this.updateActiveNav();
                
                // Disable scroll-based updates during animation
                this.isScrollingProgrammatically = true;
                
                if (this.scrollTimeout) {
                    clearTimeout(this.scrollTimeout);
                }
                
                // Calculate scroll position with header offset
                const headerOffset = this.header ? this.header.offsetHeight + 20 : 100;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                // Scroll to section
                window.scrollTo({
                    top: Math.max(0, offsetPosition),
                    behavior: 'smooth'
                });
                
                // Re-enable scroll-based updates after animation
                this.scrollTimeout = setTimeout(() => {
                    this.isScrollingProgrammatically = false;
                }, 1000);
            }
        } else {
            // No hash - default to first section
            if (this.sections && this.sections.length > 0) {
                this.activeSection = this.sections[0].id;
                this.updateActiveNav();
            }
        }
    }

    cleanup() {
        window.removeEventListener('scroll', this.boundHandleScroll);
        window.removeEventListener('resize', this.boundHandleResize);
        window.removeEventListener('hashchange', this.boundHandleHashChange);

        if (this.scrollTimeout) {
            clearTimeout(this.scrollTimeout);
        }

        // Remove click handlers from nav links
        const logoLink = document.querySelector('.logo[href="#home"]');
        const combinedLinks = [
            ...(this.navLinks || []),
            ...(this.mobileNavLinks || []),
            ...(logoLink ? [logoLink] : [])
        ];

        combinedLinks.forEach(link => {
            link.removeEventListener('click', this.boundHandleNavClick);
        });
    }
}
