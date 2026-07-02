/**
 * Portfolio Filter Module
 * Handles project filtering by category with modern animations
 * 
 * Features:
 * - Smooth fade and scale transitions
 * - Optimized performance with RAF and will-change
 * - Grid-aware layout with display:none for proper reflow
 * - Responsive across all devices (3-col desktop, 2-col tablet, 1-col mobile)
 * 
 * Last Modified: January 22, 2026
 * Changes: Updated filtering to use display:none for complete grid reflow,
 *          fixed column layout for all breakpoints.
 */

import { debounce } from '../utils/helpers.js';

export class PortfolioFilter {
    constructor() {
        this.filterButtons = document.querySelectorAll('.project-categories .category-btn');
        this.projectCards = document.querySelectorAll('.project-card');
        this.portfolioGrid = document.querySelector('.portfolio-rows');
        this.viewMoreBtn = document.getElementById('viewMoreBtn');
        
        // State management
        this.activeFilter = 'all';
        this.isAnimating = false;
        this.isExpanded = false;
        
        // Animation config
        this.animationDuration = 400;
        this.animationEasing = 'cubic-bezier(0.4, 0, 0.2, 1)';
        
        // Desktop: Show 8 projects initially (4x2 grid)
        this.visibleLimit = 8;
        
        // RAF tracking
        this.animateFrame = null;
        
        // Debounced filter to prevent rapid clicks
        this.debouncedPerformFilter = debounce(this.performFilter.bind(this), 100);
    }

    init() {
        if (!this.filterButtons.length || !this.projectCards.length) return;
        
        this.setupTransitions();
        this.setupEventListeners();
        this.setupInitialState();
    }

    /**
     * Setup CSS transitions on all project cards
     * Uses transform and opacity for GPU-accelerated animations
     */
    setupTransitions() {
        this.projectCards.forEach(card => {
            card.style.transition = `
                opacity ${this.animationDuration}ms ${this.animationEasing},
                transform ${this.animationDuration}ms ${this.animationEasing}
            `.trim();
            card.style.backfaceVisibility = 'hidden';
            card.style.transformStyle = 'preserve-3d';
        });
    }

    setupEventListeners() {
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const clickedButton = e.currentTarget;
                const filterValue = clickedButton.getAttribute('data-filter');

                // Prevent re-clicking same filter (except "all")
                if (filterValue === this.activeFilter && this.activeFilter !== 'all') return;
                
                // Prevent clicking during animation
                if (this.isAnimating) return;

                this.activeFilter = filterValue;
                this.isExpanded = false;
                
                // Update UI immediately for responsive feel
                this.updateActiveButton(clickedButton);
                this.debouncedPerformFilter(filterValue);
            });
        });

        if (this.viewMoreBtn) {
            this.viewMoreBtn.addEventListener('click', () => {
                this.isExpanded = true;
                this.performFilter(this.activeFilter);
            });
        }
    }

    setupInitialState() {
        // Set initial visibility
        this.projectCards.forEach(card => {
            card.classList.add('filter-visible');
            card.style.display = 'flex';
            card.style.opacity = '1';
            card.style.transform = 'scale(1) translateZ(0)';
        });

        // Set "All" button as active
        const allButton = document.querySelector('.category-btn[data-filter="all"]');
        if (allButton) {
            allButton.classList.add('active');
            allButton.setAttribute('aria-pressed', 'true');
        }
        
        // Initial filter check
        this.performFilter('all');
    }

    /**
     * Update active button state with immediate visual feedback
     */
    updateActiveButton(clickedButton) {
        this.filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });

        clickedButton.classList.add('active');
        clickedButton.setAttribute('aria-pressed', 'true');
    }

    /**
     * Main filtering algorithm with smooth animations
     * 
     * Animation strategy:
     * 1. Identify matching/non-matching cards
     * 2. Fade out + scale down cards to hide, then display:none
     * 3. Show cards with display:block first, then fade in + scale up
     * 4. Use display:none for complete removal from layout (proper grid reflow)
     */
    performFilter(filterValue) {
        if (this.animateFrame) {
            cancelAnimationFrame(this.animateFrame);
        }

        this.isAnimating = true;

        // Use RAF for optimal animation timing
        this.animateFrame = requestAnimationFrame(() => {
            // Step 1: Categorize cards
            const matchingCards = [];
            const nonMatchingCards = [];

            this.projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                const isMatch = filterValue === 'all' || category === filterValue;
                
                if (isMatch) {
                    matchingCards.push(card);
                } else {
                    nonMatchingCards.push(card);
                }
            });

            // Step 2: Determine visibility based on limit
            const cardsToShow = [];
            const cardsToHide = [...nonMatchingCards];

            if (this.isExpanded || matchingCards.length <= this.visibleLimit) {
                cardsToShow.push(...matchingCards);
            } else {
                cardsToShow.push(...matchingCards.slice(0, this.visibleLimit));
                cardsToHide.push(...matchingCards.slice(this.visibleLimit));
            }

            // Step 3: Apply optimizations
            const allCards = [...cardsToShow, ...cardsToHide];
            this.optimizeAnimation(allCards, true);

            // Step 4: Animate cards OUT (fade + scale down)
            cardsToHide.forEach(card => {
                card.classList.remove('filter-visible');
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9) translateZ(0)';
                card.style.pointerEvents = 'none';
                card.setAttribute('aria-hidden', 'true');
            });

            // Step 5: Animate cards IN (fade + scale up)
            cardsToShow.forEach(card => {
                // If card was hidden with display:none, show it first
                if (card.style.display === 'none' || !card.classList.contains('filter-visible')) {
                    // Make visible in DOM immediately
                    card.style.display = 'flex';
                    
                    // Set initial hidden state for animation
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.9) translateZ(0)';
                    
                    // Force reflow
                    void card.offsetWidth;
                }
                
                // Animate to visible state
                requestAnimationFrame(() => {
                    card.classList.add('filter-visible');
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1) translateZ(0)';
                    card.style.pointerEvents = 'auto';
                    card.setAttribute('aria-hidden', 'false');
                });
            });

            // Step 6: Handle View More button
            this.updateViewMoreButton(matchingCards.length);

            // Step 7: Cleanup after animation completes
            setTimeout(() => {
                // CRITICAL: Use display:none to completely remove from layout
                // This ensures proper grid reflow with NO gaps
                cardsToHide.forEach(card => {
                    card.style.display = 'none';
                });
                
                // Remove will-change to free resources
                this.optimizeAnimation(allCards, false);
                
                this.isAnimating = false;
            }, this.animationDuration + 50);
        });
    }

    /**
     * Toggle will-change for performance optimization
     * Only enable during animations, then remove to free resources
     */
    optimizeAnimation(cards, enable = true) {
        cards.forEach(card => {
            card.style.willChange = enable ? 'transform, opacity' : 'auto';
        });
    }

    /**
     * Update View More button visibility with smooth transition
     */
    updateViewMoreButton(totalMatchingCards) {
        if (!this.viewMoreBtn) return;

        const shouldShow = totalMatchingCards > this.visibleLimit && !this.isExpanded;

        if (shouldShow) {
            this.viewMoreBtn.style.display = 'inline-flex';
            this.viewMoreBtn.style.opacity = '0';
            this.viewMoreBtn.style.transform = 'translateY(10px)';
            
            // Force reflow
            void this.viewMoreBtn.offsetWidth;
            
            requestAnimationFrame(() => {
                this.viewMoreBtn.style.transition = `opacity ${this.animationDuration}ms ${this.animationEasing}, 
                                                      transform ${this.animationDuration}ms ${this.animationEasing}`;
                this.viewMoreBtn.style.opacity = '1';
                this.viewMoreBtn.style.transform = 'translateY(0)';
            });
        } else {
            this.viewMoreBtn.style.opacity = '0';
            this.viewMoreBtn.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                this.viewMoreBtn.style.display = 'none';
            }, this.animationDuration);
        }
    }

    /**
     * Cleanup method for proper resource disposal
     */
    cleanup() {
        if (this.animateFrame) {
            cancelAnimationFrame(this.animateFrame);
            this.animateFrame = null;
        }
        
        this.isAnimating = false;
        this.activeFilter = 'all';
        this.isExpanded = false;
        
        // Reset all cards
        this.projectCards.forEach(card => {
            card.style.willChange = 'auto';
        });
    }
}
