/**
 * ============================================================================
 * PERFORMANCE MONITOR - performanceMonitor.js
 * ============================================================================
 * 
 * PURPOSE:
 * Monitors and reports performance metrics for the portfolio website.
 * Helps identify bottlenecks and optimization opportunities.
 * 
 * FEATURES:
 * - Core Web Vitals measurement (LCP, FID, CLS)
 * - Resource loading timing
 * - JavaScript execution time
 * - Network performance
 * - Memory usage tracking
 * 
 * Last Modified: January 22, 2026
 * Changes: Documentation update for consistency across modules.
 * 
 * USAGE:
 * import { initPerformanceMonitoring, getPerformanceReport } from './utils/performanceMonitor.js';
 * 
 * // Initialize monitoring
 * initPerformanceMonitoring();
 * 
 * // Get report
 * const report = getPerformanceReport();
 * console.log(report);
 * 
 * ============================================================================
 */

// Performance metrics storage
const metrics = {
    navigation: {},
    resources: [],
    vitals: {},
    marks: {},
    measures: {}
};

/**
 * Initializes performance monitoring
 * Sets up observers and collectors for various metrics
 */
export function initPerformanceMonitoring() {
    // Only run in browsers that support Performance API
    if (!window.performance) {
        console.warn('Performance API not supported');
        return;
    }

    // Collect navigation timing
    collectNavigationTiming();

    // Collect resource timing
    collectResourceTiming();

    // Monitor Core Web Vitals
    monitorCoreWebVitals();

    // Set up Performance Observer
    setupPerformanceObserver();

    // Log initial report after page load
    if (document.readyState === 'complete') {
        logPerformanceReport();
    } else {
        window.addEventListener('load', logPerformanceReport);
    }
}

/**
 * Collects navigation timing metrics
 */
function collectNavigationTiming() {
    const perfData = performance.timing;
    const navigation = performance.getEntriesByType('navigation')[0];

    metrics.navigation = {
        // DNS lookup time
        dnsTime: perfData.domainLookupEnd - perfData.domainLookupStart,
        
        // TCP connection time
        tcpTime: perfData.connectEnd - perfData.connectStart,
        
        // Time to first byte
        ttfb: perfData.responseStart - perfData.requestStart,
        
        // DOM processing time
        domProcessing: perfData.domComplete - perfData.domLoading,
        
        // DOM content loaded
        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.navigationStart,
        
        // Page load time
        pageLoad: perfData.loadEventEnd - perfData.navigationStart,
        
        // Page ready time
        pageReady: perfData.domContentLoadedEventEnd - perfData.navigationStart
    };

    // Modern Navigation Timing API
    if (navigation) {
        metrics.navigation.transferSize = navigation.transferSize;
        metrics.navigation.encodedBodySize = navigation.encodedBodySize;
        metrics.navigation.decodedBodySize = navigation.decodedBodySize;
    }
}

/**
 * Collects resource timing for images, scripts, styles
 */
function collectResourceTiming() {
    const resources = performance.getEntriesByType('resource');
    
    metrics.resources = resources.map(resource => ({
        name: resource.name.split('/').pop(),
        type: resource.initiatorType,
        duration: Math.round(resource.duration),
        size: resource.transferSize || 0,
        startTime: Math.round(resource.startTime)
    }));

    // Calculate totals by type
    const totals = {};
    resources.forEach(r => {
        const type = r.initiatorType;
        if (!totals[type]) {
            totals[type] = { count: 0, size: 0, duration: 0 };
        }
        totals[type].count++;
        totals[type].size += r.transferSize || 0;
        totals[type].duration += r.duration;
    });

    metrics.resourceSummary = totals;
}

/**
 * Monitors Core Web Vitals (LCP, FID, CLS)
 */
function monitorCoreWebVitals() {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
        try {
            const lcpObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                metrics.vitals.lcp = Math.round(lastEntry.renderTime || lastEntry.loadTime);
            });
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
            // LCP not supported
        }

        // First Input Delay (FID)
        try {
            const fidObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach((entry) => {
                    metrics.vitals.fid = Math.round(entry.processingStart - entry.startTime);
                });
            });
            fidObserver.observe({ entryTypes: ['first-input'] });
        } catch (e) {
            // FID not supported
        }

        // Cumulative Layout Shift (CLS)
        try {
            let clsScore = 0;
            const clsObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        clsScore += entry.value;
                        metrics.vitals.cls = Math.round(clsScore * 1000) / 1000;
                    }
                }
            });
            clsObserver.observe({ entryTypes: ['layout-shift'] });
        } catch (e) {
            // CLS not supported
        }
    }

    // First Contentful Paint (FCP)
    const paintEntries = performance.getEntriesByType('paint');
    paintEntries.forEach(entry => {
        if (entry.name === 'first-contentful-paint') {
            metrics.vitals.fcp = Math.round(entry.startTime);
        }
    });
}

/**
 * Sets up Performance Observer for custom marks and measures
 */
function setupPerformanceObserver() {
    if (!('PerformanceObserver' in window)) return;

    try {
        const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (entry.entryType === 'mark') {
                    metrics.marks[entry.name] = entry.startTime;
                } else if (entry.entryType === 'measure') {
                    metrics.measures[entry.name] = entry.duration;
                }
            }
        });
        observer.observe({ entryTypes: ['mark', 'measure'] });
    } catch (e) {
        // Observer not supported
    }
}

/**
 * Creates a custom performance mark
 * 
 * @param {string} name - Name of the mark
 */
export function mark(name) {
    if (window.performance && performance.mark) {
        performance.mark(name);
    }
}

/**
 * Creates a custom performance measure between two marks
 * 
 * @param {string} name - Name of the measure
 * @param {string} startMark - Start mark name
 * @param {string} endMark - End mark name
 */
export function measure(name, startMark, endMark) {
    if (window.performance && performance.measure) {
        try {
            performance.measure(name, startMark, endMark);
        } catch (e) {
            console.warn(`Could not create measure ${name}:`, e.message);
        }
    }
}

/**
 * Gets memory usage (if available)
 * 
 * @returns {Object|null} Memory usage info
 */
function getMemoryUsage() {
    if (performance.memory) {
        return {
            usedJSHeapSize: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
            totalJSHeapSize: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
            jsHeapSizeLimit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
        };
    }
    return null;
}

/**
 * Generates a comprehensive performance report
 * 
 * @returns {Object} Performance report
 */
export function getPerformanceReport() {
    const memory = getMemoryUsage();

    return {
        timestamp: new Date().toISOString(),
        navigation: metrics.navigation,
        vitals: metrics.vitals,
        resources: {
            total: metrics.resources.length,
            summary: metrics.resourceSummary,
            details: metrics.resources
        },
        memory: memory,
        marks: metrics.marks,
        measures: metrics.measures,
        scores: {
            lcp: scoreLCP(metrics.vitals.lcp),
            fid: scoreFID(metrics.vitals.fid),
            cls: scoreCLS(metrics.vitals.cls),
            overall: calculateOverallScore()
        }
    };
}

/**
 * Scores LCP (Largest Contentful Paint)
 * Good: < 2.5s, Needs Improvement: 2.5-4s, Poor: > 4s
 */
function scoreLCP(lcp) {
    if (!lcp) return 'unknown';
    if (lcp < 2500) return 'good';
    if (lcp < 4000) return 'needs-improvement';
    return 'poor';
}

/**
 * Scores FID (First Input Delay)
 * Good: < 100ms, Needs Improvement: 100-300ms, Poor: > 300ms
 */
function scoreFID(fid) {
    if (!fid) return 'unknown';
    if (fid < 100) return 'good';
    if (fid < 300) return 'needs-improvement';
    return 'poor';
}

/**
 * Scores CLS (Cumulative Layout Shift)
 * Good: < 0.1, Needs Improvement: 0.1-0.25, Poor: > 0.25
 */
function scoreCLS(cls) {
    if (cls === undefined) return 'unknown';
    if (cls < 0.1) return 'good';
    if (cls < 0.25) return 'needs-improvement';
    return 'poor';
}

/**
 * Calculates overall performance score
 */
function calculateOverallScore() {
    const scores = [
        scoreLCP(metrics.vitals.lcp),
        scoreFID(metrics.vitals.fid),
        scoreCLS(metrics.vitals.cls)
    ];

    const goodCount = scores.filter(s => s === 'good').length;
    const poorCount = scores.filter(s => s === 'poor').length;

    if (goodCount === 3) return 'excellent';
    if (goodCount >= 2) return 'good';
    if (poorCount >= 2) return 'poor';
    return 'needs-improvement';
}

/**
 * Logs performance report to console
 */
function logPerformanceReport() {
    const report = getPerformanceReport();

    console.group('🚀 Performance Report');
    
    console.group('📊 Core Web Vitals');
    console.log(`LCP: ${report.vitals.lcp || 'N/A'}ms [${report.scores.lcp}]`);
    console.log(`FID: ${report.vitals.fid || 'N/A'}ms [${report.scores.fid}]`);
    console.log(`CLS: ${report.vitals.cls !== undefined ? report.vitals.cls : 'N/A'} [${report.scores.cls}]`);
    console.log(`FCP: ${report.vitals.fcp || 'N/A'}ms`);
    console.groupEnd();

    console.group('⏱️ Navigation Timing');
    console.log(`DNS: ${report.navigation.dnsTime}ms`);
    console.log(`TCP: ${report.navigation.tcpTime}ms`);
    console.log(`TTFB: ${report.navigation.ttfb}ms`);
    console.log(`DOM Processing: ${report.navigation.domProcessing}ms`);
    console.log(`Page Load: ${report.navigation.pageLoad}ms`);
    console.groupEnd();

    console.group('📦 Resources');
    console.log(`Total: ${report.resources.total}`);
    if (report.resources.summary) {
        Object.entries(report.resources.summary).forEach(([type, data]) => {
            const sizeMB = (data.size / 1024 / 1024).toFixed(2);
            console.log(`${type}: ${data.count} files, ${sizeMB}MB, ${Math.round(data.duration)}ms`);
        });
    }
    console.groupEnd();

    if (report.memory) {
        console.group('💾 Memory');
        console.log(`Used: ${report.memory.usedJSHeapSize}MB`);
        console.log(`Total: ${report.memory.totalJSHeapSize}MB`);
        console.log(`Limit: ${report.memory.jsHeapSizeLimit}MB`);
        console.groupEnd();
    }

    console.log(`\n⭐ Overall Score: ${report.scores.overall.toUpperCase()}`);
    console.groupEnd();
}

/**
 * Exports performance report as JSON
 * Useful for saving to file or sending to analytics
 * 
 * @returns {string} JSON string of performance report
 */
export function exportReport() {
    const report = getPerformanceReport();
    return JSON.stringify(report, null, 2);
}

/**
 * Downloads performance report as JSON file
 */
export function downloadReport() {
    const report = exportReport();
    const blob = new Blob([report], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Make functions available in console for debugging
if (typeof window !== 'undefined') {
    window.performanceMonitor = {
        getReport: getPerformanceReport,
        exportReport,
        downloadReport,
        mark,
        measure
    };
}
