/**
 * ============================================================================
 * PREMIUM UI CONTROLLER
 * ============================================================================
 * 
 * PURPOSE:
 * Manages premium UI features like scroll progress indicator,
 * scroll-to-top button, and toast notifications
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * ============================================================================
 */

export class PremiumUIController {
    constructor() {
        this.scrollProgress = null;
        this.scrollToTopBtn = null;
        this.docHeight = 0;
        this.winHeight = 0;
        this.scrollPercent = 0;
        
        // Bound handlers for proper cleanup
        this.boundHandleScroll = null;
        this.boundHandleResize = null;
    }

    init() {
        this.createScrollProgress();
        this.createScrollToTop();
        this.setupEventListeners();
    }

    createScrollProgress() {
        // Create scroll progress bar if it doesn't exist
        if (!document.querySelector('.scroll-progress')) {
            this.scrollProgress = document.createElement('div');
            this.scrollProgress.className = 'scroll-progress';
            this.scrollProgress.setAttribute('role', 'progressbar');
            this.scrollProgress.setAttribute('aria-label', 'Page scroll progress');
            this.scrollProgress.setAttribute('aria-valuemin', '0');
            this.scrollProgress.setAttribute('aria-valuemax', '100');
            document.body.appendChild(this.scrollProgress);
        } else {
            this.scrollProgress = document.querySelector('.scroll-progress');
        }
    }

    createScrollToTop() {
        // Create scroll-to-top button if it doesn't exist
        if (!document.querySelector('.scroll-to-top')) {
            this.scrollToTopBtn = document.createElement('button');
            this.scrollToTopBtn.className = 'scroll-to-top';
            this.scrollToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
            this.scrollToTopBtn.setAttribute('aria-label', 'Scroll to top');
            this.scrollToTopBtn.setAttribute('title', 'Back to top');
            document.body.appendChild(this.scrollToTopBtn);

            // Add click handler
            this.scrollToTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        } else {
            this.scrollToTopBtn = document.querySelector('.scroll-to-top');
        }
    }

    setupEventListeners() {
        // Bind handlers for proper cleanup
        this.boundHandleScroll = () => {
            requestAnimationFrame(() => {
                this.updateScrollProgress();
                this.updateScrollToTop();
            });
        };
        
        this.boundHandleResize = () => {
            this.updateDimensions();
        };
        
        // Update on scroll with passive listener for performance
        window.addEventListener('scroll', this.boundHandleScroll, { passive: true });

        // Update on resize
        window.addEventListener('resize', this.boundHandleResize, { passive: true });

        // Initial update
        this.updateDimensions();
        this.updateScrollProgress();
        this.updateScrollToTop();
    }

    updateDimensions() {
        this.docHeight = document.documentElement.scrollHeight;
        this.winHeight = window.innerHeight;
    }

    updateScrollProgress() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        this.docHeight = document.documentElement.scrollHeight;
        this.winHeight = window.innerHeight;
        
        this.scrollPercent = (scrollTop / (this.docHeight - this.winHeight)) * 100;
        this.scrollPercent = Math.min(100, Math.max(0, this.scrollPercent));

        if (this.scrollProgress) {
            this.scrollProgress.style.width = this.scrollPercent + '%';
            this.scrollProgress.setAttribute('aria-valuenow', Math.round(this.scrollPercent));
        }
    }

    updateScrollToTop() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (this.scrollToTopBtn) {
            if (scrollTop > 300) {
                this.scrollToTopBtn.classList.add('visible');
            } else {
                this.scrollToTopBtn.classList.remove('visible');
            }
        }
    }

    /**
     * Cleanup method for proper resource disposal
     * Removes event listeners and DOM elements
     * 
     * @public
     * @returns {void}
     */
    cleanup() {
        if (this.boundHandleScroll) {
            window.removeEventListener('scroll', this.boundHandleScroll);
        }
        if (this.boundHandleResize) {
            window.removeEventListener('resize', this.boundHandleResize);
        }
        if (this.scrollProgress?.parentNode) {
            this.scrollProgress.parentNode.removeChild(this.scrollProgress);
        }
        if (this.scrollToTopBtn?.parentNode) {
            this.scrollToTopBtn.parentNode.removeChild(this.scrollToTopBtn);
        }
    }

    /**
     * Show toast notification
     * @param {string} message - The message to display
     * @param {string} type - 'success', 'error', or 'info'
     * @param {number} duration - How long to show (ms)
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'polite');

        document.body.appendChild(toast);

        // Trigger reflow for animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
}

/**
 * ============================================================================
 * SMOOTH SCROLL ENHANCEMENTS
 * ============================================================================
 * Enhanced smooth scrolling with easing
 * ============================================================================
 */
export class SmoothScrollEnhancer {
    constructor() {
        this.links = [];
        this.clickHandlers = new Map();
    }

    init() {
        // Find all anchor links that point to sections
        this.links = document.querySelectorAll('a[href^="#"]');
        
        this.links.forEach(link => {
            const handler = (e) => {
                const href = link.getAttribute('href');
                
                if (href !== '#' && href.length > 1) {
                    const target = document.querySelector(href);
                    
                    if (target) {
                        e.preventDefault();
                        this.smoothScrollTo(target);
                    }
                }
            };
            
            link.addEventListener('click', handler);
            this.clickHandlers.set(link, handler);
        });
    }

    /**
     * Cleanup method for proper resource disposal
     * @public
     * @returns {void}
     */
    cleanup() {
        this.clickHandlers.forEach((handler, link) => {
            link.removeEventListener('click', handler);
        });
        this.clickHandlers.clear();
        this.links = [];
    }

    smoothScrollTo(element) {
        const headerOffset = 80; // Account for sticky header
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}
