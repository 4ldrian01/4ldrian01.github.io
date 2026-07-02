/**
 * ============================================================================
 * MODULE INDEX - index.js
 * ============================================================================
 * 
 * PURPOSE:
 * Barrel export file that re-exports all modules from a single entry point.
 * This pattern provides:
 * 
 * 1. CLEANER IMPORTS: Import multiple modules from one path
 * 2. ENCAPSULATION: Hides internal module structure from consumers
 * 3. MAINTAINABILITY: Easy to add/remove/rename modules
 * 4. DISCOVERABILITY: Shows all available modules in one place
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 *   import { ScrollManager, FormManager } from './modules/index.js';
 * 
 * ============================================================================
 */

// Core Modules
export { ScrollManager } from './scroll-manager.js';
export { ThemeManager } from './theme-manager.js';
export { HamburgerMenu } from './hamburger-menu.js';
export { default as CertificateModal } from './certificate-modal.js';

// Animation Modules
export { SectionAnimator } from './section-animator.js';
export { TextAnimation } from './text-animation.js';
export { StatsAnimation } from './stats-animation.js';

// Interactive Modules
export { FormManager } from './form-manager.js';
export { PortfolioFilter } from './portfolio-filter.js';
export { ProjectModal } from './project-modal.js';
export { CertificationNav } from './certification-nav.js';
export { ReadMoreToggle } from './read-more-toggle.js';
export { ScrollRevealAnimator, ParallaxScroll } from './scroll-reveal-animator.js';
export { PremiumUIController, SmoothScrollEnhancer } from './premium-ui-controller.js';

