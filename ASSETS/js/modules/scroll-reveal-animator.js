/**
 * ============================================================================
 * SCROLL REVEAL ANIMATOR - Enhanced Intersection Observer
 * ============================================================================
 * 
 * PURPOSE:
 * Provides smooth scroll-reveal animations with staggered effects
 * Uses Intersection Observer API for performance
 * 
 * FEATURES:
 * - Fade in animations on scroll
 * - Staggered child animations
 * - Multiple animation types (fade, slide, scale)
 * - Respects prefers-reduced-motion
 * - Highly performant with IntersectionObserver
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * ============================================================================
 */

export class ScrollRevealAnimator {
    constructor() {
        this.elements = [];
        this.observer = null;
        this.observerOptions = {
            root: null,
            rootMargin: '0px 0px -100px 0px', // Trigger 100px before element enters viewport
            threshold: [0, 0.1, 0.25, 0.5]
        };
    }

    init() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            // Skip animations if user prefers reduced motion
            return;
        }

        // Find all elements with scroll-reveal classes
        this.elements = [
            ...document.querySelectorAll('.scroll-reveal'),
            ...document.querySelectorAll('.scroll-reveal-stagger'),
            ...document.querySelectorAll('[data-animate]')
        ];

        if (this.elements.length === 0) {
            return;
        }

        // Create the Intersection Observer
        this.observer = new IntersectionObserver(
            this.handleIntersection.bind(this),
            this.observerOptions
        );

        // Observe each element
        this.elements.forEach(element => {
            this.observer.observe(element);
        });

        // Also observe skill cards for animation pause/play optimization
        this.initAnimationOptimization();
    }

    /**
     * Pause animations on elements not in viewport for better performance
     * @private
     */
    initAnimationOptimization() {
        const skillCards = document.querySelectorAll('.skill-card');
        if (skillCards.length === 0) return;

        const animationObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                    } else {
                        entry.target.classList.remove('in-view');
                    }
                });
            },
            { rootMargin: '50px', threshold: 0 }
        );

        skillCards.forEach(card => animationObserver.observe(card));
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.1) {
                // Element is visible, add the visible class
                entry.target.classList.add('is-visible');
                
                // Stop observing once animated (for performance)
                this.observer.unobserve(entry.target);
            }
        });
    }

    // Method to manually add animation to elements
    animateElement(element, animationType = 'fade-in-up') {
        if (!element) return;

        element.classList.add(`animate-${animationType}`);
    }

    // Cleanup method
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
    }
}

/**
 * ============================================================================
 * PARALLAX SCROLL EFFECT
 * ============================================================================
 * Adds subtle parallax effect to hero section on desktop
 * ============================================================================
 */
export class ParallaxScroll {
    constructor() {
        this.heroElement = document.querySelector('.hero-right');
        this.lastScrollY = 0;
        this.ticking = false;
        this.boundHandleScroll = null;
        this.isActive = false;
    }

    init() {
        // Only enable on desktop devices
        if (window.innerWidth < 1024) {
            return;
        }

        if (!this.heroElement) {
            return;
        }

        this.boundHandleScroll = this.handleScroll.bind(this);
        this.isActive = true;
        window.addEventListener('scroll', this.boundHandleScroll, { passive: true });
    }

    handleScroll() {
        this.lastScrollY = window.scrollY;

        if (!this.ticking) {
            requestAnimationFrame(() => {
                this.updateParallax();
                this.ticking = false;
            });
            this.ticking = true;
        }
    }

    updateParallax() {
        // Only apply parallax when hero is in viewport
        const heroRect = this.heroElement.getBoundingClientRect();
        
        if (heroRect.bottom > 0 && heroRect.top < window.innerHeight) {
            // Subtle parallax effect (moves slower than scroll)
            const parallaxOffset = this.lastScrollY * 0.3;
            this.heroElement.style.transform = `translateY(${parallaxOffset}px) translateZ(0)`;
        }
    }

    /**
     * Cleanup method for proper resource disposal
     * @public
     * @returns {void}
     */
    cleanup() {
        if (this.boundHandleScroll) {
            window.removeEventListener('scroll', this.boundHandleScroll);
            this.boundHandleScroll = null;
        }
        if (this.heroElement) {
            this.heroElement.style.transform = '';
        }
        this.isActive = false;
    }
}
