/**
 * ============================================================================
 * LAZY LOADER UTILITY - lazyLoader.js
 * ============================================================================
 * 
 * PURPOSE:
 * Provides utilities for lazy loading images and modules to optimize
 * initial page load performance and reduce bandwidth consumption.
 * 
 * FEATURES:
 * - Intersection Observer-based image lazy loading
 * - Responsive image support (srcset)
 * - WebP format support with fallback
 * - Module dynamic imports
 * - Performance monitoring
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * import { lazyLoadImages, lazyLoadModule } from './utils/lazyLoader.js';
 * 
 * // Lazy load images
 * lazyLoadImages('.lazy-image');
 * 
 * // Lazy load a module
 * const module = await lazyLoadModule('./modules/MyModule.js');
 * 
 * ============================================================================
 */

/**
 * Lazy loads images using Intersection Observer
 * Supports srcset and WebP format with fallback
 * 
 * @param {string} selector - CSS selector for images to lazy load
 * @param {Object} options - Intersection Observer options
 * @returns {IntersectionObserver} Observer instance
 */
export function lazyLoadImages(selector = '[data-src]', options = {}) {
    const defaultOptions = {
        root: null,
        rootMargin: '50px', // Start loading 50px before entering viewport
        threshold: 0.01
    };

    const observerOptions = { ...defaultOptions, ...options };

    // Check for Intersection Observer support
    if (!('IntersectionObserver' in window)) {
        loadAllImages(selector);
        return null;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                loadImage(img);
                observer.unobserve(img);
            }
        });
    }, observerOptions);

    // Observe all images matching selector
    const images = document.querySelectorAll(selector);
    images.forEach(img => imageObserver.observe(img));

    return imageObserver;
}

/**
 * Loads a single image with srcset and WebP support
 * Enhanced with loading states and blur-up effect
 * 
 * @param {HTMLImageElement} img - Image element to load
 */
function loadImage(img) {
    // Add loading state
    img.setAttribute('data-loading', 'true');
    
    // Load srcset if available
    if (img.dataset.srcset) {
        img.srcset = img.dataset.srcset;
    }

    // Load main src
    if (img.dataset.src) {
        img.src = img.dataset.src;
    }

    // Add loaded class when image loads with smooth transition
    img.addEventListener('load', () => {
        // Small delay for blur-up effect
        setTimeout(() => {
            img.classList.add('loaded');
            img.removeAttribute('data-loading');
            img.removeAttribute('data-src');
            img.removeAttribute('data-srcset');
        }, 100);
    }, { once: true });

    // Handle load errors
    img.addEventListener('error', () => {
        img.classList.add('load-error');
        img.removeAttribute('data-loading');
    }, { once: true });
}

/**
 * Fallback: Load all images immediately (for browsers without IntersectionObserver)
 * 
 * @param {string} selector - CSS selector for images
 */
function loadAllImages(selector) {
    const images = document.querySelectorAll(selector);
    images.forEach(img => loadImage(img));
}

/**
 * Lazy loads a JavaScript module dynamically
 * Provides error handling and performance monitoring
 * 
 * @param {string} modulePath - Path to module file
 * @returns {Promise<Module>} Loaded module
 */
export async function lazyLoadModule(modulePath) {
    try {
        const module = await import(modulePath);
        return module;
    } catch (error) {
        throw error;
    }
}

/**
 * Preloads an image for better UX
 * Useful for critical images that should load ASAP
 * 
 * @param {string} src - Image source URL
 * @returns {Promise<HTMLImageElement>} Loaded image
 */
export function preloadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

/**
 * Checks if browser supports WebP format
 * 
 * @returns {Promise<boolean>} True if WebP is supported
 */
export async function supportsWebP() {
    if (!self.createImageBitmap) return false;

    const webpData = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
    
    try {
        const blob = await fetch(webpData).then(r => r.blob());
        return await createImageBitmap(blob).then(() => true, () => false);
    } catch {
        return false;
    }
}

/**
 * Creates a responsive image with srcset
 * 
 * @param {string} basePath - Base path without extension
 * @param {string} alt - Alt text for image
 * @param {Array<number>} widths - Array of image widths available
 * @param {string} extension - Image file extension (jpg, png, etc.)
 * @returns {HTMLImageElement} Configured image element
 */
export function createResponsiveImage(basePath, alt, widths = [400, 800, 1200], extension = 'jpg') {
    const img = document.createElement('img');
    img.alt = alt;
    img.loading = 'lazy'; // Native lazy loading

    // Create srcset
    const srcset = widths.map(w => `${basePath}-${w}w.${extension} ${w}w`).join(', ');
    img.srcset = srcset;
    
    // Default src (use largest size)
    img.src = `${basePath}-${widths[widths.length - 1]}w.${extension}`;
    
    // Add sizes attribute for responsive selection
    img.sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px';

    return img;
}

/**
 * Initializes lazy loading for all images in the page
 * Call this once when DOM is ready
 */
export function initLazyLoading() {
    // Lazy load images with data-src
    lazyLoadImages('[data-src]');

    // Native lazy loading fallback for older implementations
    const nativeLazyImages = document.querySelectorAll('img[loading="lazy"]');
    if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading is supported
        nativeLazyImages.forEach(img => {
            if (!img.src && img.dataset.src) {
                img.src = img.dataset.src;
            }
        });
    } else {
        // Fallback to Intersection Observer
        lazyLoadImages('img[loading="lazy"]');
    }
}
