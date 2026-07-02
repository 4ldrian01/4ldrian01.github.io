/**
 * CertificateModal Module
 * =====================
 * Handles clickable certificate images with modal preview functionality
 * Uses dedicated cert-overlay styles for optimal certificate display
 * 
 * Features:
 * - Click to zoom certificate images
 * - Keyboard accessible (Enter, Space, Escape)
 * - Smooth fade and zoom animations (certZoomIn)
 * - Scroll lock when modal open
 * - Responsive across all breakpoints
 * - Dark background optimized for certificate viewing
 * - Mobile back button support (History API integration)
 * 
 * Dependencies:
 * - modal.css (.cert-overlay styles)
 * 
 * Last Modified: January 22, 2026
 * Changes: Added History API integration for mobile/tablet back button navigation.
 *          Pressing back button now closes modal instead of navigating away.
 * 
 * @class CertificateModal
 */

class CertificateModal {
    /**
     * Creates a CertificateModal instance
     * Initializes modal structure and event listeners
     * 
     * @constructor
     */
    constructor() {
        this.overlay = null;
        this.overlayImg = null;
        this.certImages = null;
        this.observer = null;
        
        /** @type {boolean} Tracks if modal pushed history state */
        this.hasHistoryState = false;
        
        /** @type {Function} Bound popstate handler for cleanup */
        this.boundPopstateHandler = this.handlePopstate.bind(this);
        
        this.init();
    }

    /**
     * Initialize the certificate modal system
     * Creates overlay and binds all certificate images
     * 
     * @private
     * @returns {void}
     */
    init() {
        this.createOverlay();
        this.bindCertificateImages();
    }

    /**
     * Creates the modal overlay structure
     * Reuses profile-overlay styles for consistency
     * 
     * @private
     * @returns {void}
     */
    createOverlay() {
        // Create overlay structure (use dedicated cert-overlay styles)
        this.overlay = document.createElement('div');
        this.overlay.className = 'cert-overlay hidden';
        this.overlay.setAttribute('role', 'dialog');
        this.overlay.setAttribute('aria-modal', 'true');
        this.overlay.setAttribute('aria-label', 'Certificate image preview');

        const imgWrapper = document.createElement('div');
        imgWrapper.className = 'cert-overlay__img-wrapper';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn-close cert-overlay__close';
        closeBtn.setAttribute('aria-label', 'Close certificate preview');
        closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

        this.overlayImg = document.createElement('img');
        this.overlayImg.className = 'cert-overlay__img';
        this.overlayImg.alt = 'Certificate preview';

        imgWrapper.appendChild(this.overlayImg);
        this.overlay.appendChild(closeBtn);
        this.overlay.appendChild(imgWrapper);
        document.body.appendChild(this.overlay);

        // Bind close handlers
        closeBtn.addEventListener('click', () => this.hideOverlay());
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.hideOverlay();
        });

        // Escape key handler
        document.addEventListener('keydown', (e) => {
            if (!this.overlay.classList.contains('hidden') && e.key === 'Escape') {
                this.hideOverlay();
            }
        });
        
        // Back button support (History API) for mobile/tablet
        window.addEventListener('popstate', this.boundPopstateHandler);
    }
    
    /**
     * Handles browser back button (popstate event)
     * Closes modal instead of navigating away on mobile/tablet
     * 
     * @private
     * @param {PopStateEvent} e - The popstate event
     * @returns {void}
     */
    handlePopstate(e) {
        if (!this.overlay.classList.contains('hidden') && this.hasHistoryState) {
            e.preventDefault();
            this.hideOverlay(true); // true = triggered by back button
        }
    }

    /**
     * Binds click handlers to all certificate images AND containers
     * Makes images clickable with proper accessibility
     * Also binds to containers to handle clicks on badge overlay
     * 
     * @private
     * @returns {void}
     */
    bindCertificateImages() {
        // Select all certificate images within cert-card components
        this.certImages = document.querySelectorAll('.cert-card .cert-image');
        
        if (!this.certImages || this.certImages.length === 0) {
            this.observeForCertImages();
            return;
        }

        this.attachImageHandlers();
        this.attachContainerHandlers();
    }

    /**
     * Attaches click handlers to certificate image containers
     * CRITICAL FIX: Ensures clicks work even when badge covers part of image
     * 
     * @private
     * @returns {void}
     */
    attachContainerHandlers() {
        const containers = document.querySelectorAll('.cert-card .cert-image-container');
        
        containers.forEach((container, index) => {
            // Avoid double-binding
            if (container.dataset.containerBound === 'true') {
                return;
            }

            // Get the image inside this container
            const img = container.querySelector('.cert-image');
            if (!img) return;

            // Click handler for container (catches badge area clicks)
            container.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showOverlay(img);
            });

            // Make container keyboard accessible
            container.setAttribute('role', 'button');
            container.setAttribute('tabindex', '0');
            container.setAttribute('aria-label', 'View certificate in full size');

            // Keyboard accessibility
            container.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.showOverlay(img);
                }
            });

            container.dataset.containerBound = 'true';
        });
    }

    /**
     * Attaches click and keyboard handlers to certificate images
     * Separated from bindCertificateImages for retry logic
     * 
     * @private
     * @returns {void}
     */
    attachImageHandlers() {
        this.certImages.forEach((img, index) => {
            // Avoid double-binding if observer fires after manual bind
            if (img.dataset.certModalBound === 'true') {
                return;
            }

            // Click handler for image
            img.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showOverlay(img);
            });

            // Keyboard accessibility (Enter/Space to open)
            img.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.showOverlay(img);
                }
            });

            img.dataset.certModalBound = 'true';
        });
    }

    /**
     * Watches DOM for dynamically loaded certificate images (async fetch)
     * Ensures handlers attach even if components load after script execution
     * Also watches for containers
     *
     * @private
     * @returns {void}
     */
    observeForCertImages() {
        if (this.observer) return;

        this.observer = new MutationObserver(() => {
            const images = document.querySelectorAll('.cert-card .cert-image');
            const containers = document.querySelectorAll('.cert-card .cert-image-container');
            
            if (images && images.length > 0) {
                this.certImages = images;
                this.attachImageHandlers();
                
                // Also attach container handlers if not already done
                if (containers && containers.length > 0) {
                    this.attachContainerHandlers();
                }
                
                if (this.observer) {
                    this.observer.disconnect();
                    this.observer = null;
                }
            }
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Shows the modal overlay with certificate image
     * Locks scroll and displays enlarged image
     * 
     * @private
     * @param {HTMLImageElement} sourceImg - The certificate image to display
     * @returns {void}
     */
    showOverlay(sourceImg) {
        if (!this.overlay || !this.overlayImg) return;

        // CRITICAL FIX: Set image source and ensure it's loaded
        this.overlayImg.src = sourceImg.src;
        this.overlayImg.alt = sourceImg.alt || 'Certificate preview';
        
        // Ensure image is visible (override any CSS that might hide it)
        this.overlayImg.style.display = 'block';
        this.overlayImg.style.opacity = '1';
        this.overlayImg.style.visibility = 'visible';
        
        // Show overlay
        this.overlay.classList.remove('hidden');
        
        // Lock scroll
        document.body.classList.add('modal-open');
        document.documentElement.classList.add('modal-open');
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        
        // Push history state for back button support (mobile/tablet)
        if (!this.hasHistoryState) {
            history.pushState({ modal: 'certificate' }, '', location.href);
            this.hasHistoryState = true;
        }
    }

    /**
     * Hides the modal overlay
     * Unlocks scroll and triggers fade out animation
     * 
     * @private
     * @returns {void}
     */
    /**
     * Hides the modal overlay
     * Unlocks scroll and triggers fade out animation
     * 
     * @private
     * @param {boolean} fromBackButton - Whether triggered by browser back button
     * @returns {void}
     */
    hideOverlay(fromBackButton = false) {
        if (!this.overlay) return;

        // Unlock scroll immediately
        document.body.classList.remove('modal-open');
        document.documentElement.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        
        // Trigger fade out
        requestAnimationFrame(() => {
            this.overlay.classList.add('hidden');
        });
        
        // Clean up history state (if not triggered by back button)
        // If closed manually (X or backdrop), go back to remove the pushed state
        if (this.hasHistoryState && !fromBackButton) {
            history.back();
        }
        this.hasHistoryState = false;
    }

    /**
     * Refresh certificate image bindings
     * Useful if certificates are dynamically added
     * 
     * @public
     * @returns {void}
     */
    refresh() {
        this.bindCertificateImages();
    }

    /**
     * Destroy the modal and remove all event listeners
     * Cleanup method for proper garbage collection
     * 
     * @public
     * @returns {void}
     */
    destroy() {
        // Remove popstate listener
        window.removeEventListener('popstate', this.boundPopstateHandler);
        
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        if (this.overlay && this.overlay.parentNode) {
            this.overlay.parentNode.removeChild(this.overlay);
        }
        this.overlay = null;
        this.overlayImg = null;
        this.certImages = null;
        this.hasHistoryState = false;
    }
}

// Export for ES6 modules
export default CertificateModal;
