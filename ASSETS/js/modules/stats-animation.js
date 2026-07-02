/**
 * ============================================================================
 * STATS ANIMATION MODULE - StatsAnimation.js
 * ============================================================================
 * 
 * PURPOSE:
 * Provides smooth scroll-triggered animations for the statistics section.
 * Animates counter numbers from 0 to target values with easing.
 * 
 * FEATURES:
 * - IntersectionObserver-based scroll detection
 * - Counter animation with easeOutQuart easing
 * - Fade and slide-in effects for the entire stats section
 * - Respects user's reduced motion preferences
 * - One-time animation trigger for performance
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * const statsAnim = new StatsAnimation();
 * statsAnim.init();
 * 
 * HTML REQUIREMENTS:
 * - .stats-section container
 * - .stat-number elements with data-target attributes
 * 
 * ============================================================================
 */

export class StatsAnimation {
    constructor() {
        this.statsSection = document.querySelector('.stats-section');
        this.statsContainer = this.statsSection?.querySelector('.stats-container') || null;
        this.stats = this.statsContainer ? this.statsContainer.querySelectorAll('.stat-number') : [];
        this.hasAnimated = false;
        this.observer = null;
        this.motionQuery = typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        this.prefersReducedMotion = this.motionQuery?.matches ?? false;
        this.handleMotionPreferenceChange();
    }

    init() {
        if (!this.statsSection || !this.stats.length) return;

        this.hideSection();

        if (this.prefersReducedMotion) {
            this.showFinalValues();
            return;
        }

        this.startObserver();
    }

    startObserver() {
        if (this.observer) {
            this.observer.disconnect();
        }

        // Trigger animation when user scrolls halfway into the stats section
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.hasAnimated) {
                    this.revealSection();
                    setTimeout(() => this.animateStats(), 300);
                    this.hasAnimated = true;
                    this.observer.disconnect();
                }
            });
        }, { 
            threshold: 0.5, // Trigger at 50% visibility (halfway point)
            rootMargin: '0px 0px -10% 0px' // Slight offset for better UX
        });

        this.observer.observe(this.statsSection);
    }

    hideSection() {
        if (!this.statsContainer) return;
        this.statsSection?.classList.add('is-preparing');
        this.statsSection?.classList.remove('is-visible');
        this.statsContainer.setAttribute('aria-hidden', 'true');
        this.statsContainer.style.opacity = '0';
        this.statsContainer.style.visibility = 'hidden';
        this.statsContainer.style.transform = 'translateY(40px)';
        this.statsContainer.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), visibility 0s linear 0.6s';
    }

    revealSection() {
        if (!this.statsContainer) return;
        this.statsSection?.classList.add('is-visible');
        this.statsSection?.classList.remove('is-preparing');
        this.statsContainer.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => {
            this.statsContainer.style.opacity = '1';
            this.statsContainer.style.visibility = 'visible';
            this.statsContainer.style.transform = 'translateY(0)';
            this.statsContainer.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), visibility 0s linear 0s';
        });
    }

    // Easing function for smooth deceleration
    easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    animateStats() {
        this.stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target')) || 0;
            const duration = 2000; // 2 seconds
            const startTime = performance.now();

            const updateNumber = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easedProgress = this.easeOutQuart(progress);
                const current = Math.floor(easedProgress * target);

                stat.textContent = current.toLocaleString();

                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                } else {
                    stat.textContent = target.toLocaleString();
                }
            };

            requestAnimationFrame(updateNumber);
        });
    }

    showFinalValues() {
        this.stats.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target')) || 0;
            stat.textContent = target.toLocaleString();
        });
        this.hasAnimated = true;
        if (this.statsContainer) {
            this.statsContainer.style.transition = 'none';
        }
        this.revealSection();
    }

    handleMotionPreferenceChange() {
        if (!this.motionQuery) return;

        const updatePreference = (event) => {
            this.prefersReducedMotion = event.matches;
        };

        if (this.motionQuery.addEventListener) {
            this.motionQuery.addEventListener('change', updatePreference);
        } else if (this.motionQuery.addListener) {
            this.motionQuery.addListener(updatePreference);
        }
    }

    /**
     * Cleanup method for proper resource disposal
     * Disconnects observer and clears references
     * 
     * @public
     * @returns {void}
     */
    cleanup() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        this.hasAnimated = false;
    }
}
