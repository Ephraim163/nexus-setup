'use client';

import { useEffect, useState } from 'react';

interface PerformanceMemory {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

interface PerformanceMetrics {
  fcp: number;
  lcp: number;
  inp: number;
  cls: number;
  ttfb: number;
  memory?: PerformanceMemory;
}

// Define proper types for analytics
interface GtagFunction {
  (command: string, eventName: string, parameters: Record<string, string | number>): void;
}

interface WindowWithGtag extends Window {
  gtag?: GtagFunction;
}

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsMonitoring(true);
    
    // Core Web Vitals monitoring
    if ('web-vital' in window) {
      import('web-vitals').then((webVitals) => {
        const performanceMetrics: PerformanceMetrics = {
          fcp: 0,
          lcp: 0,
          inp: 0,
          cls: 0,
          ttfb: 0,
        };

        webVitals.onCLS((metric) => {
          performanceMetrics.cls = metric.value;
          console.log('CLS:', metric);
          sendToAnalytics('CLS', metric.value);
          updateMetrics(performanceMetrics);
        });
        
        webVitals.onINP((metric) => {
          performanceMetrics.inp = metric.value;
          console.log('INP:', metric.value);
          sendToAnalytics('INP', metric.value);
          updateMetrics(performanceMetrics);
        });
        
        webVitals.onFCP((metric) => {
          performanceMetrics.fcp = metric.value;
          console.log('FCP:', metric.value);
          sendToAnalytics('FCP', metric.value);
          updateMetrics(performanceMetrics);
        });
        
        webVitals.onLCP((metric) => {
          performanceMetrics.lcp = metric.value;
          console.log('LCP:', metric.value);
          sendToAnalytics('LCP', metric.value);
          updateMetrics(performanceMetrics);
        });
        
        webVitals.onTTFB((metric) => {
          performanceMetrics.ttfb = metric.value;
          console.log('TTTB:', metric.value);
          sendToAnalytics('TTFB', metric.value);
          updateMetrics(performanceMetrics);
        });
      });
    }

    // Performance API monitoring
    if ('performance' in window) {
      // Navigation timing
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            const navigationMetrics = {
              domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart,
              loadComplete: navEntry.loadEventEnd - navEntry.loadEventStart,
              domInteractive: navEntry.domInteractive,
              firstPaint: navEntry.domContentLoadedEventEnd,
              totalLoadTime: navEntry.loadEventEnd - navEntry.fetchStart,
            };
            console.log('Navigation timing:', navigationMetrics);
            sendToAnalytics('Navigation', navigationMetrics.totalLoadTime);
          }
        }
      });
      
      observer.observe({ entryTypes: ['navigation'] });

      // Resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resourceEntry = entry as PerformanceResourceTiming;
            if (resourceEntry.duration > 1000) { // Log slow resources
              console.warn('Slow resource loaded:', {
                name: resourceEntry.name,
                duration: resourceEntry.duration,
                size: resourceEntry.transferSize,
                type: resourceEntry.initiatorType,
              });
              sendToAnalytics('SlowResource', resourceEntry.duration);
            }
          }
        }
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });

      // Long tasks monitoring
      const longTaskObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'longtask') {
            const longTaskEntry = entry as PerformanceEntry;
            console.warn('Long task detected:', {
              duration: longTaskEntry.duration,
              startTime: longTaskEntry.startTime,
            });
            sendToAnalytics('LongTask', longTaskEntry.duration);
          }
        }
      });
      
      longTaskObserver.observe({ entryTypes: ['longtask'] });
    }

    // Memory monitoring (if available)
    if ('memory' in performance) {
      const memoryInfo = (performance as Performance & { memory?: PerformanceMemory }).memory;
      const updateMemoryMetrics = () => {
        if (!memoryInfo) return;
        
        const memoryMetrics = {
          usedJSHeapSize: memoryInfo.usedJSHeapSize / 1024 / 1024, // MB
          totalJSHeapSize: memoryInfo.totalJSHeapSize / 1024 / 1024, // MB
          jsHeapSizeLimit: memoryInfo.jsHeapSizeLimit / 1024 / 1024, // MB
        };
        
        if (memoryMetrics.usedJSHeapSize > memoryMetrics.jsHeapSizeLimit * 0.8) {
          console.warn('High memory usage detected:', memoryMetrics);
          sendToAnalytics('HighMemory', memoryMetrics.usedJSHeapSize);
        }
        
        setMetrics(prev => prev ? { ...prev, memory: memoryMetrics } : null);
      };
      
      // Update memory metrics every 5 seconds
      const memoryInterval = setInterval(updateMemoryMetrics, 5000);
      updateMemoryMetrics(); // Initial call
      
      return () => clearInterval(memoryInterval);
    }

    // User interaction monitoring
    let interactionCount = 0;
    const interactionEvents = ['click', 'keydown', 'scroll', 'touchstart'];
    
    const handleInteraction = () => {
      interactionCount++;
      if (interactionCount % 10 === 0) { // Log every 10 interactions
        console.log('User interactions:', interactionCount);
        sendToAnalytics('UserInteractions', interactionCount);
      }
    };
    
    interactionEvents.forEach(event => {
      document.addEventListener(event, handleInteraction, { passive: true });
    });

    // Cleanup
    return () => {
      interactionEvents.forEach(event => {
        document.removeEventListener(event, handleInteraction);
      });
    };
  }, []);

  const updateMetrics = (newMetrics: Partial<PerformanceMetrics>) => {
    setMetrics(prev => prev ? { ...prev, ...newMetrics } : newMetrics as PerformanceMetrics);
  };

  // Send metrics to analytics service
  const sendToAnalytics = (metricName: string, value: number) => {
    if (process.env.NODE_ENV === 'production') {
      // Replace with your analytics service
      console.log(`📊 Sending ${metricName}: ${value} to analytics`);
      
      // Example: Google Analytics 4
      if (typeof window !== 'undefined' && (window as WindowWithGtag).gtag) {
        try {
          (window as WindowWithGtag).gtag!('event', 'performance_metric', {
            metric_name: metricName,
            metric_value: value,
            page_location: window.location.href,
          });
        } catch (error) {
          console.warn('Failed to send analytics event:', error);
        }
      }
    }
  };

  // Performance score calculation
  const getPerformanceScore = () => {
    if (!metrics) return 0;
    
    let score = 100;
    
    // Deduct points for poor performance
    if (metrics.fcp > 1800) score -= 20; // FCP > 1.8s
    if (metrics.lcp > 2500) score -= 25; // LCP > 2.5s
    if (metrics.inp > 100) score -= 15;  // INP > 100ms
    if (metrics.cls > 0.1) score -= 20;  // CLS > 0.1
    if (metrics.ttfb > 600) score -= 20; // TTFB > 600ms
    
    return Math.max(0, score);
  };

  if (!isMonitoring) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg text-xs font-mono z-50 max-w-xs">
      <div className="font-bold mb-2">Performance Monitor</div>
      {metrics && (
        <div className="space-y-1">
          <div>Score: {getPerformanceScore()}/100</div>
          <div>FCP: {metrics.fcp.toFixed(0)}ms</div>
          <div>LCP: {metrics.lcp.toFixed(0)}ms</div>
          <div>INP: {metrics.inp.toFixed(0)}ms</div>
          <div>CLS: {metrics.cls.toFixed(3)}</div>
          <div>TTFB: {metrics.ttfb.toFixed(0)}ms</div>
          {metrics.memory && (
            <div>Memory: {metrics.memory.usedJSHeapSize.toFixed(1)}MB</div>
          )}
        </div>
      )}
    </div>
  );
}
