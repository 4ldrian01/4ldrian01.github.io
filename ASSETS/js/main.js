/**
 * Main Application Entry Point
 * 
 * Initializes all modules using a phased approach:
 * - Phase 1 (Critical): ScrollManager, HamburgerMenu, ThemeManager, FormManager
 * - Phase 2 (Animations): SectionAnimator, TextAnimation, StatsAnimation  
 * - Phase 3 (Interactive): PortfolioFilter, ProjectModal, CertificationNav
 * 
 * Last Modified: January 22, 2026
 * Changes: Added History API integration for mobile/tablet back button navigation
 *          on Profile Picture and Hero Image modals.
 */

import {
    ScrollManager,
    FormManager,
    StatsAnimation,
    TextAnimation,
    PortfolioFilter,
    CertificationNav,
    HamburgerMenu,
    SectionAnimator,
    ProjectModal,
    ThemeManager,
    ReadMoreToggle,
    ScrollRevealAnimator,
    ParallaxScroll,
    PremiumUIController,
    SmoothScrollEnhancer,
    CertificateModal
} from './modules/index.js';

import { initLazyLoading, initPerformanceMonitoring } from './utils/index.js';

/**
 * Main Portfolio Application Controller
 * Manages module lifecycle and cleanup.
 */
class PortfolioApp {
    constructor() {
        this.modules = {};
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;
        this.isInitialized = true;

        this.initCriticalModules();

        requestAnimationFrame(() => {
            this.initAnimationModules();
            this.initInteractiveModules();
            this.updateCopyrightYear();
        });

        window.addEventListener('beforeunload', () => this.cleanup());
    }

    /** Phase 1: Critical UI modules needed immediately */
    initCriticalModules() {
        // Initialize performance monitoring (development only)
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            initPerformanceMonitoring();
        }

        // Initialize lazy loading for images
        initLazyLoading();

        // Scroll handling - sticky header and nav highlighting
        this.modules.scrollManager = new ScrollManager();
        this.modules.scrollManager.init();

        // Mobile hamburger menu
        this.modules.hamburgerMenu = new HamburgerMenu();
        this.modules.hamburgerMenu.init();

        // Theme Manager - handles light/dark mode
        this.modules.themeManager = new ThemeManager();
        this.modules.themeManager.init();

        // Contact form validation and submission
        this.modules.formManager = new FormManager();
        this.modules.formManager.init();

        // Read More toggle - MUST be in critical phase to hide third paragraph immediately
        this.modules.readMoreToggle = new ReadMoreToggle();
        this.modules.readMoreToggle.init();
        
        // Scroll Reveal Animator - Enhanced scroll animations
        this.modules.scrollRevealAnimator = new ScrollRevealAnimator();
        this.modules.scrollRevealAnimator.init();
        
        // Parallax Scroll Effect (Desktop only)
        this.modules.parallaxScroll = new ParallaxScroll();
        this.modules.parallaxScroll.init();
        
        // Premium UI Controller - Scroll progress, scroll-to-top, toasts
        this.modules.premiumUI = new PremiumUIController();
        this.modules.premiumUI.init();
        
        // Smooth Scroll Enhancer
        this.modules.smoothScroll = new SmoothScrollEnhancer();
        this.modules.smoothScroll.init();
    }

    /** Phase 2: Animation modules deferred until after first paint */
    initAnimationModules() {
        // Section scroll animations (unified animator replaces AOS)
        this.modules.sectionAnimator = new SectionAnimator();
        this.modules.sectionAnimator.init();

        // Hero text typing effect
        this.modules.textAnimation = new TextAnimation();
        this.modules.textAnimation.init();

        // Stats counter animation
        this.modules.statsAnimation = new StatsAnimation();
        this.modules.statsAnimation.init();
    }

    /** Phase 3: Interactive modules for user engagement */
    initInteractiveModules() {
        // Portfolio project filtering
        this.modules.portfolioFilter = new PortfolioFilter();
        this.modules.portfolioFilter.init();

        // Project detail modal
        this.modules.projectModal = new ProjectModal();
        this.modules.projectModal.init();

        // Certification carousel navigation
        this.modules.certificationNav = new CertificationNav();
        this.modules.certificationNav.init();

        // Certificate image modal functionality
        this.modules.certificateModal = new CertificateModal();
        // Note: CertificateModal auto-initializes in constructor, no explicit init() needed

        // Soft skills toggle functionality (inline, no separate module)
        this.initSoftSkillsToggle();
        
        // Image loading state detection for project cards
        this.initImageLoadingStates();
        
        // Profile picture overlay functionality (About section)
        this.initProfilePictureOverlay();
        
        // Hero image modal functionality
        this.initHeroImageModal();
    }

    /**
     * Initializes image loading state detection for project cards
     * Adds 'loaded' class when images finish loading for CSS transitions
     * 
     * @private
     * @returns {void}
     */
    initImageLoadingStates() {
        // Handle project images
        const projectImages = document.querySelectorAll('.project-img');
        
        projectImages.forEach(img => {
            const container = img.closest('.project-img-container');
            
            // Check if image is already loaded (from cache)
            if (img.complete && img.naturalHeight !== 0) {
                img.classList.add('loaded');
                if (container) container.classList.add('loaded');
            } else {
                // Add load event listener for async loading
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                    if (container) container.classList.add('loaded');
                });
                
                // Handle error state - hide loading animation on error
                img.addEventListener('error', () => {
                    if (container) container.classList.add('loaded');
                });
            }
        });

        // Ensure About images are always visible (fix dark theme bug)
        const aboutImages = document.querySelectorAll('.about-image');
        aboutImages.forEach(img => {
            img.classList.add('loaded');
            const container = img.closest('.about-image-container');
            if (container) container.classList.add('loaded');
            
            // Ensure visibility in both themes
            img.style.opacity = '1';
            img.style.visibility = 'visible';
        });

        // Also ensure Hero image is visible
        const heroImage = document.querySelector('.profile-frame img');
        if (heroImage) {
            heroImage.classList.add('loaded');
            heroImage.style.opacity = '1';
            heroImage.style.visibility = 'visible';
        }
        
        // Ensure certificate images are visible and loaded
        const certImages = document.querySelectorAll('.cert-image');
        certImages.forEach(img => {
            img.classList.add('loaded');
            const container = img.closest('.cert-image-container');
            if (container) container.classList.add('loaded');
            
            img.style.opacity = '1';
            img.style.visibility = 'visible';
        });
    }

    /**
     * Initializes profile picture clickable overlay
     * Allows users to view enlarged profile picture similar to certificates
     * Includes History API support for mobile back button navigation
     * 
     * @private
     * @returns {void}
     */
    initProfilePictureOverlay() {
        const profileImage = document.querySelector('.about-image');
        if (!profileImage) return;
        
        // History state tracking for back button support
        let hasHistoryState = false;

        // Create overlay structure
        const overlay = document.createElement('div');
        overlay.className = 'profile-overlay hidden';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Profile picture preview');

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'profile-overlay__img-wrapper';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-close profile-overlay__close';
        closeBtn.setAttribute('aria-label', 'Close profile picture preview');
        closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

        const overlayImg = document.createElement('img');
        overlayImg.className = 'profile-overlay__img';
        overlayImg.alt = 'Profile picture preview';

        imgWrapper.appendChild(overlayImg);
        overlay.appendChild(closeBtn);
        overlay.appendChild(imgWrapper);
        document.body.appendChild(overlay);

        const hideOverlay = (fromBackButton = false) => {
            // Unlock scroll immediately for instant responsiveness
            document.body.classList.remove('modal-open');
            document.documentElement.classList.remove('modal-open');
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            // Then trigger fade out animation
            requestAnimationFrame(() => {
                overlay.classList.add('hidden');
            });
            
            // Clean up history state (if not triggered by back button)
            if (hasHistoryState && !fromBackButton) {
                history.back();
            }
            hasHistoryState = false;
        };

        const showOverlay = () => {
            overlayImg.src = profileImage.src;
            overlayImg.alt = profileImage.alt || 'Profile picture preview';
            overlay.classList.remove('hidden');
            document.body.classList.add('modal-open');
            document.documentElement.classList.add('modal-open');
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
            
            // Push history state for back button support (mobile/tablet)
            if (!hasHistoryState) {
                history.pushState({ modal: 'profile' }, '', location.href);
                hasHistoryState = true;
            }
        };
        
        // Back button support (History API) for mobile/tablet
        window.addEventListener('popstate', (e) => {
            if (!overlay.classList.contains('hidden') && hasHistoryState) {
                e.preventDefault();
                hideOverlay(true); // true = triggered by back button
            }
        });

        // Make profile image clickable
        profileImage.style.cursor = 'zoom-in';
        profileImage.addEventListener('click', showOverlay);

        // Close overlay handlers
        closeBtn.addEventListener('click', () => hideOverlay());
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) hideOverlay();
        });
        document.addEventListener('keydown', (e) => {
            if (!overlay.classList.contains('hidden') && e.key === 'Escape') hideOverlay();
        });
    }

    /**
     * Initializes Hero section image clickable modal
     * Creates zoom-in modal similar to About section and Certifications
     * Includes History API support for mobile back button navigation
     * 
     * @private
     * @returns {void}
     */
    initHeroImageModal() {
        // Select both desktop and mobile/tablet hero images
        const heroImageDesktop = document.querySelector('.profile-frame img');
        const heroImageMobile = document.querySelector('.hero-profile-mobile img');
        
        // Exit if neither image exists
        if (!heroImageDesktop && !heroImageMobile) return;
        
        // History state tracking for back button support
        let hasHistoryState = false;

        // Create overlay structure (reuse profile-overlay styles)
        const overlay = document.createElement('div');
        overlay.className = 'profile-overlay hero-modal-overlay hidden';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Hero image preview');

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'profile-overlay__img-wrapper';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-close hero-overlay__close';
        closeBtn.setAttribute('aria-label', 'Close hero image preview');
        closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

        const overlayImg = document.createElement('img');
        overlayImg.className = 'profile-overlay__img';
        overlayImg.alt = 'Hero image preview';

        imgWrapper.appendChild(overlayImg);
        overlay.appendChild(closeBtn);
        overlay.appendChild(imgWrapper);
        document.body.appendChild(overlay);

        const hideOverlay = (fromBackButton = false) => {
            // Unlock scroll immediately
            document.body.classList.remove('modal-open');
            document.documentElement.classList.remove('modal-open');
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            // Trigger fade out
            requestAnimationFrame(() => {
                overlay.classList.add('hidden');
            });
            
            // Clean up history state (if not triggered by back button)
            if (hasHistoryState && !fromBackButton) {
                history.back();
            }
            hasHistoryState = false;
        };

        const showOverlay = (sourceImage) => {
            overlayImg.src = sourceImage.src;
            overlayImg.alt = sourceImage.alt || 'Hero image preview';
            overlay.classList.remove('hidden');
            document.body.classList.add('modal-open');
            document.documentElement.classList.add('modal-open');
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
            
            // Push history state for back button support (mobile/tablet)
            if (!hasHistoryState) {
                history.pushState({ modal: 'hero' }, '', location.href);
                hasHistoryState = true;
            }
        };
        
        // Back button support (History API) for mobile/tablet
        window.addEventListener('popstate', (e) => {
            if (!overlay.classList.contains('hidden') && hasHistoryState) {
                e.preventDefault();
                hideOverlay(true); // true = triggered by back button
            }
        });

        // Setup for desktop hero image
        if (heroImageDesktop) {
            heroImageDesktop.style.cursor = 'zoom-in';
            heroImageDesktop.parentElement.style.cursor = 'zoom-in';
            heroImageDesktop.setAttribute('role', 'button');
            heroImageDesktop.setAttribute('tabindex', '0');
            heroImageDesktop.setAttribute('aria-label', 'Click to view enlarged hero image');
            
            heroImageDesktop.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showOverlay(heroImageDesktop);
            });
            
            heroImageDesktop.parentElement.addEventListener('click', (e) => {
                e.preventDefault();
                showOverlay(heroImageDesktop);
            });
            
            heroImageDesktop.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showOverlay(heroImageDesktop);
                }
            });
        }

        // Setup for mobile/tablet hero image
        if (heroImageMobile) {
            heroImageMobile.style.cursor = 'zoom-in';
            heroImageMobile.parentElement.style.cursor = 'zoom-in';
            heroImageMobile.setAttribute('role', 'button');
            heroImageMobile.setAttribute('tabindex', '0');
            heroImageMobile.setAttribute('aria-label', 'Click to view enlarged hero image');
            
            heroImageMobile.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showOverlay(heroImageMobile);
            });
            
            heroImageMobile.parentElement.addEventListener('click', (e) => {
                e.preventDefault();
                showOverlay(heroImageMobile);
            });
            
            heroImageMobile.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    showOverlay(heroImageMobile);
                }
            });
        }

        // Close overlay handlers
        closeBtn.addEventListener('click', () => hideOverlay());
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) hideOverlay();
        });
        
        // Escape key handler (reuse existing listener pattern)
        document.addEventListener('keydown', (e) => {
            if (!overlay.classList.contains('hidden') && e.key === 'Escape') {
                hideOverlay();
            }
        });
    }

    /**
     * Initializes the soft skills toggle button functionality
     * Handles expand/collapse behavior with responsive support
     * 
     * @private
     * @returns {void}
     */
    initSoftSkillsToggle() {
        const toggleBtn = document.querySelector('.soft-skills-toggle');
        const skillsList = document.querySelector('.soft-skills-list');
        
        if (!toggleBtn || !skillsList) return;

        // Cache child elements
        const toggleText = toggleBtn.querySelector('.toggle-text');
        const icon = toggleBtn.querySelector('i');

        /**
         * Helper function to set expanded state
         * @param {boolean} expanded - Whether list should be expanded
         */
        const setExpanded = (expanded) => {
            toggleBtn.setAttribute('aria-expanded', String(expanded));
            skillsList.classList.toggle('expanded', expanded);
            
            if (toggleText) {
                toggleText.textContent = expanded ? 'Show Less' : 'Show More';
            }
            
            if (icon) {
                icon.style.transform = expanded ? 'rotate(180deg)' : 'rotate(0deg)';
            }
        };

        // Set initial state based on screen size
        if (window.matchMedia('(min-width: 1024px)').matches) {
            skillsList.classList.add('expanded'); // Always expanded on desktop
        } else {
            setExpanded(false); // Collapsed on mobile/tablet
        }

        // Toggle button click handler
        toggleBtn.addEventListener('click', () => {
            const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
            setExpanded(!isExpanded);
        });

        // Debounced resize handler
        let resizeTimeout;
        const handleResize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (window.matchMedia('(min-width: 1024px)').matches) {
                    skillsList.classList.add('expanded');
                } else {
                    // Keep collapsed on mobile unless user has expanded
                    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
                    if (!isExpanded) {
                        skillsList.classList.remove('expanded');
                    }
                }
            }, 150);
        };

        // Handle responsive behavior on resize
        window.addEventListener('resize', handleResize, { passive: true });
    }

    /**
     * Updates the copyright year in the footer
     * Automatically sets to current year for maintenance-free operation
     * 
     * @private
     * @returns {void}
     */
    updateCopyrightYear() {
        const yearElement = document.getElementById('currentYear');
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }

    /**
     * Cleanup method called before page unload
     * Properly disposes of all modules to prevent memory leaks
     * 
     * @private
     * @returns {void}
     */
    cleanup() {
        // Iterate through all modules and call their cleanup methods
        Object.values(this.modules).forEach(module => {
            if (module && typeof module.cleanup === 'function') {
                module.cleanup();
            }
        });
    }
}

// ============================================================================
// APPLICATION INITIALIZATION
// ============================================================================

/**
 * Initialize the application when DOM is fully loaded
 * Creates and starts the PortfolioApp instance
 */
let appInstance = null;

const startPortfolioApp = () => {
    if (appInstance) return;
    appInstance = new PortfolioApp();
    appInstance.init();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startPortfolioApp, { once: true });
} else {
    // DOM is already ready (common when using dynamic imports after fetch)
    startPortfolioApp();
}
