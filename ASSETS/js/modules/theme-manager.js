/**
 * ============================================================================
 * THEME MANAGER MODULE - ThemeManager.js
 * ============================================================================
 * 
 * PURPOSE:
 * Manages light/dark theme switching with persistent storage.
 * Supports multiple toggle buttons (mobile + desktop).
 * 
 * FEATURES:
 * - LocalStorage persistence for user preference
 * - Device-specific defaults (mobile=light, desktop=dark)
 * - Smooth transitions between themes
 * - Updates toggle button icons dynamically
 * - Prevents flash of unstyled content (FOUC)
 * 
 * THEME VARIABLES:
 * - Uses CSS Custom Properties via [data-theme] attribute
 * - Light theme: Pantone Cloud Dancer (#F0EEE9) base
 * - Dark theme: Dark backgrounds with red accents
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * const themeManager = new ThemeManager();
 * themeManager.init();
 * 
 * ============================================================================
 */

export class ThemeManager {
    constructor() {
        this.themeToggles = []; // Array to hold multiple toggle buttons
        this.body = document.body;

        // Sync with the theme set in head script to prevent FOUC
        // This ensures ThemeManager uses the exact same theme that was already applied
        const initialTheme = typeof window !== 'undefined' && window.__INITIAL_THEME__;
        const inlineTheme = document.documentElement.getAttribute('data-theme');
        this.persistedTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;

        // Priority: 1) Initial theme from head script, 2) inline theme, 3) persisted, 4) default
        this.theme = initialTheme || inlineTheme || this.persistedTheme || this.getDefaultTheme();
    }

    init() {
        // Get all toggle buttons (mobile + desktop)
        this.themeToggles = document.querySelectorAll('.theme-toggle');

        // Immediately sync toggle button states before any paint
        // This prevents the icon "jump" where button state doesn't match theme
        this.syncToggleStates(this.theme);

        // Apply theme (updates toggle button state to match)
        this.applyTheme(this.theme, { skipPersist: true, skipTransition: true });

        // Event listeners for all toggle buttons
        this.themeToggles.forEach(toggle => {
            toggle.addEventListener('click', () => this.toggleTheme());
        });
    }

    /**
     * Synchronizes toggle button states with current theme
     * Called before applyTheme to prevent visual jump
     * 
     * @private
     * @param {string} theme - Current theme ('light' or 'dark')
     * @returns {void}
     */
    syncToggleStates(theme) {
        this.themeToggles.forEach(toggle => {
            const icon = toggle.querySelector('i');
            if (theme === 'light') {
                toggle.classList.remove('active');
                if (icon) icon.className = 'fas fa-moon';
            } else {
                toggle.classList.add('active');
                if (icon) icon.className = 'fas fa-sun';
            }
        });
    }

    /**
     * Toggles between light and dark themes
     * Called by theme toggle button click events (mobile + desktop)
     * 
     * @public
     * @returns {void}
     */
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.theme);
    }

    /**
     * Applies the specified theme across the entire application
     * Updates CSS custom properties, localStorage, toggle button states, and meta tags
     * 
     * Why this approach:
     * - [data-theme] attribute on <html> triggers CSS custom property changes in themes/theme.css
     * - theme-transitioning class enables smooth fade between themes (400ms duration)
     * - localStorage persistence ensures user preference survives page refreshes
     * - Toggle button icon updates (moon for dark, sun for light) provide visual feedback
     * - Meta theme-color updates mobile browser chrome to match active theme
     * 
     * @public
     * @param {string} theme - Theme name ('light' or 'dark')
     * @param {Object} options - Configuration options
     * @param {boolean} [options.skipPersist=false] - Skip localStorage save (used on init)
     * @param {boolean} [options.skipTransition=false] - Skip animation (prevents FOUC on load)
     * @returns {void}
     */
    applyTheme(theme, { skipPersist = false, skipTransition = false } = {}) {
        const root = document.documentElement;
        
        // Add transition class for smooth theme change (unless initial load)
        if (!skipTransition) {
            root.classList.add('theme-transitioning');
            this.body.classList.add('theme-transitioning');
            
            // Remove transition class and will-change after animation completes (300ms)
            setTimeout(() => {
                root.classList.remove('theme-transitioning');
                this.body.classList.remove('theme-transitioning');
            }, 300);
        }
        
        root.setAttribute('data-theme', theme);

        if (!skipPersist && typeof window !== 'undefined') {
            localStorage.setItem('theme', theme);
        }
        
        // Update all toggle buttons
        this.themeToggles.forEach(toggle => {
            const icon = toggle.querySelector('i');
            if (theme === 'light') {
                toggle.classList.remove('active');
                if (icon) icon.className = 'fas fa-moon';
            } else {
                toggle.classList.add('active');
                if (icon) icon.className = 'fas fa-sun';
            }
        });
        
        // Update meta theme-color for mobile browsers
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', theme === 'light' ? '#f0eee9' : '#000000');
        }
    }

    /**
     * Determines the default theme based on device screen size
     * Device-specific defaults for optimal readability:
     * - Desktop/Laptop (≥1024px): Dark theme (reduces eye strain during long sessions)
     * - Tablet/Mobile (<1024px): Light theme (better visibility in varied lighting conditions)
     * 
     * Why device-specific defaults:
     * - Desktop users typically work in controlled lighting environments
     * - Mobile users often use devices outdoors/in bright environments
     * - Dark theme on large screens is popular among developers
     * 
     * @private
     * @returns {string} Default theme name ('light' or 'dark')
     */
    getDefaultTheme() {
        if (typeof window === 'undefined') {
            return 'dark';
        }

        // Desktop/Laptop (>=1024px) = Dark theme
        // Tablet/Mobile (<=1023px) = Light theme
        const isDesktopOrLaptop = window.matchMedia('(min-width: 1024px)').matches;
        return isDesktopOrLaptop ? 'dark' : 'light';
    }

    /**
     * Cleanup method for proper resource disposal
     * @public
     * @returns {void}
     */
    cleanup() {
        // Remove theme transitioning classes if present
        document.documentElement.classList.remove('theme-transitioning');
        document.body.classList.remove('theme-transitioning');
    }
}
