// Error tracking utility
// Replace with your preferred error tracking service (Sentry, LogRocket, etc.)

interface ErrorContext {
  userId?: string;
  componentStack?: string;
  extra?: Record<string, unknown>;
}

class ErrorTracker {
  private isInitialized = false;
  private userId: string | null = null;

  init(_dsn?: string) {
    if (this.isInitialized) return;

    // Initialize error tracking service
    // Example: Sentry.init({ dsn });

    if (import.meta.env.DEV) {
      console.log('[ErrorTracker] Initialized in development mode');
    }

    this.isInitialized = true;
  }

  setUser(userId: string | null) {
    this.userId = userId;

    // Example: Sentry.setUser(userId ? { id: userId } : null);
  }

  captureException(error: Error, context?: ErrorContext) {
    const enrichedContext = {
      ...context,
      userId: context?.userId ?? this.userId,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    if (import.meta.env.DEV) {
      console.error('[ErrorTracker] Exception:', error);
      console.error('[ErrorTracker] Context:', enrichedContext);
    }

    // Example: Sentry.captureException(error, { extra: enrichedContext });
  }

  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
    if (import.meta.env.DEV) {
      console[level === 'error' ? 'error' : level === 'warning' ? 'warn' : 'log'](
        `[ErrorTracker] ${level.toUpperCase()}: ${message}`
      );
    }

    // Example: Sentry.captureMessage(message, level);
  }

  addBreadcrumb(message: string, category: string, data?: Record<string, unknown>) {
    if (import.meta.env.DEV) {
      console.log(`[ErrorTracker] Breadcrumb [${category}]: ${message}`, data);
    }

    // Example: Sentry.addBreadcrumb({ message, category, data });
  }
}

export const errorTracker = new ErrorTracker();

// React Error Boundary helper
export function captureReactError(error: Error, errorInfo: React.ErrorInfo) {
  errorTracker.captureException(error, {
    componentStack: errorInfo.componentStack ?? undefined,
  });
}

// Global error handler
export function setupGlobalErrorHandlers() {
  window.addEventListener('error', (event) => {
    errorTracker.captureException(event.error || new Error(event.message), {
      extra: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason));

    errorTracker.captureException(error, {
      extra: { type: 'unhandledrejection' },
    });
  });
}
