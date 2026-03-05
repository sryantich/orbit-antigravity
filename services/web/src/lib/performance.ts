// Performance monitoring utilities

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private marks: Map<string, number> = new Map();

  // Mark the start of an operation
  mark(name: string) {
    this.marks.set(name, performance.now());
  }

  // Measure time since mark
  measure(name: string, markName?: string): number | null {
    const startMark = markName || name;
    const startTime = this.marks.get(startMark);

    if (startTime === undefined) {
      console.warn(`[Performance] Mark "${startMark}" not found`);
      return null;
    }

    const duration = performance.now() - startTime;
    this.marks.delete(startMark);

    this.recordMetric(name, duration, 'ms');

    return duration;
  }

  // Record a metric
  recordMetric(name: string, value: number, unit: string = 'ms') {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    if (import.meta.env.DEV) {
      console.log(`[Performance] ${name}: ${value.toFixed(2)}${unit}`);
    }

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics.shift();
    }
  }

  // Get Web Vitals
  getWebVitals(): Record<string, number | null> {
    const entries = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    if (!entries) {
      return {
        ttfb: null,
        fcp: null,
        domContentLoaded: null,
        load: null,
      };
    }

    return {
      ttfb: entries.responseStart - entries.requestStart,
      domContentLoaded: entries.domContentLoadedEventEnd - entries.fetchStart,
      load: entries.loadEventEnd - entries.fetchStart,
    };
  }

  // Get all recorded metrics
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  // Clear metrics
  clear() {
    this.metrics = [];
    this.marks.clear();
  }

  // Report metrics (send to analytics)
  report() {
    const vitals = this.getWebVitals();

    if (import.meta.env.DEV) {
      console.log('[Performance] Web Vitals:', vitals);
      console.log('[Performance] Custom Metrics:', this.metrics);
    }

    // Send to analytics service
    // Example: analytics.track('Performance Metrics', { vitals, metrics: this.metrics });
  }
}

export const perfMonitor = new PerformanceMonitor();

// Hook for measuring component render time
export function useRenderTime(componentName: string) {
  const startTime = performance.now();

  return () => {
    const duration = performance.now() - startTime;
    perfMonitor.recordMetric(`render:${componentName}`, duration);
  };
}

// Decorator for async function timing
export function withTiming<T extends (...args: any[]) => Promise<any>>(fn: T, name: string): T {
  return (async (...args: Parameters<T>) => {
    perfMonitor.mark(name);
    try {
      return await fn(...args);
    } finally {
      perfMonitor.measure(name);
    }
  }) as T;
}
