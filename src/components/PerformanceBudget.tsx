'use client';

import { useEffect, useState, useCallback } from 'react';

interface PerformanceBudget {
  fcp: { warning: number; error: number };
  lcp: { warning: number; error: number };
  inp: { warning: number; error: number };
  cls: { warning: number; error: number };
  ttfb: { warning: number; error: number };
  bundleSize: { warning: number; error: number };
}

const DEFAULT_BUDGET: PerformanceBudget = {
  fcp: { warning: 1800, error: 2500 },
  lcp: { warning: 2500, error: 4000 },
  inp: { warning: 100, error: 300 },
  cls: { warning: 0.1, error: 0.25 },
  ttfb: { warning: 600, error: 1000 },
  bundleSize: { warning: 200, error: 300 },
};

interface BudgetViolation {
  metric: string;
  value: number;
  threshold: number;
  severity: 'warning' | 'error';
}

interface WindowWithGtag extends Window {
  gtag?: (event: string, data: Record<string, unknown>) => void;
}

export default function PerformanceBudget() {
  const [violations, setViolations] = useState<BudgetViolation[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const sendToAnalytics = useCallback((eventName: string, data: Record<string, unknown>) => {
    if (process.env.NODE_ENV === 'production') {
      console.log(`📊 Performance budget violation: ${eventName}`, data);
      
      // Example: Google Analytics 4
      if (typeof window !== 'undefined' && (window as WindowWithGtag).gtag) {
        try {
          (window as WindowWithGtag).gtag!('event', { eventName, ...data });
        } catch (error) {
          console.warn('Failed to send analytics event:', error);
        }
      }
    }
  }, []);

  const checkBudget = useCallback((metric: keyof PerformanceBudget, value: number) => {
    const budget = DEFAULT_BUDGET[metric];
    let severity: 'warning' | 'error' | null = null;

    if (value > budget.error) {
      severity = 'error';
    } else if (value > budget.warning) {
      severity = 'warning';
    }

    if (severity) {
      const violation: BudgetViolation = {
        metric,
        value,
        threshold: severity === 'error' ? budget.error : budget.warning,
        severity,
      };

      setViolations(prev => {
        const existing = prev.find(v => v.metric === metric);
        if (existing) {
          return prev.map(v => v.metric === metric ? violation : v);
        }
        return [...prev, violation];
      });

      // Log violation
      console.warn(`Performance budget violation: ${metric} = ${value} (${severity})`);
      
      // Send to analytics
      sendToAnalytics('budget_violation', {
        metric,
        value,
        threshold: violation.threshold,
        severity,
      });
    }
  }, [sendToAnalytics]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Monitor Core Web Vitals
    if ('web-vital' in window) {
      import('web-vitals').then((webVitals) => {
        webVitals.onCLS((metric) => checkBudget('cls', metric.value));
        webVitals.onINP((metric) => checkBudget('inp', metric.value));
        webVitals.onFCP((metric) => checkBudget('fcp', metric.value));
        webVitals.onLCP((metric) => checkBudget('lcp', metric.value));
        webVitals.onTTFB((metric) => checkBudget('ttfb', metric.value));
      });
    }

    // Monitor bundle size
    if ('performance' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            const bundleSize = navEntry.transferSize / 1024; // KB
            checkBudget('bundleSize', bundleSize);
          }
        }
      });
      
      observer.observe({ entryTypes: ['navigation'] });
    }

    // Show component after a delay to avoid initial flash
    const timer = setTimeout(() => setIsVisible(true), 2000);
    return () => clearTimeout(timer);
  }, [checkBudget]);



  const getViolationIcon = (severity: string) => {
    return severity === 'error' ? '🔴' : '🟡';
  };

  const getViolationColor = (severity: string) => {
    return severity === 'error' ? 'bg-red-600' : 'bg-yellow-600';
  };

  if (!isVisible || violations.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 bg-black/90 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm">
      <div className="font-bold mb-2 text-red-400">Performance Budget</div>
      <div className="space-y-2">
        {violations.map((violation) => (
          <div key={violation.metric} className="flex items-center space-x-2">
            <span>{getViolationIcon(violation.severity)}</span>
            <span className="text-sm">
              {violation.metric.toUpperCase()}: {violation.value.toFixed(1)}
            </span>
            <span className={`px-2 py-1 rounded text-xs ${getViolationColor(violation.severity)}`}>
              {violation.severity}
            </span>
          </div>
        ))}
      </div>
      <button
        onClick={() => setViolations([])}
        className="mt-3 text-xs text-gray-400 hover:text-white transition-colors"
      >
        Dismiss
      </button>
    </div>
  );
}
