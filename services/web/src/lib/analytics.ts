// Analytics utility
// Replace with your preferred analytics service (Mixpanel, Amplitude, PostHog, etc.)

type EventProperties = Record<string, string | number | boolean | null>;

class Analytics {
  private isInitialized = false;
  private queue: Array<{ event: string; properties: EventProperties }> = [];

  init(_apiKey?: string) {
    if (this.isInitialized) return;

    // Initialize analytics service
    // Example: mixpanel.init(apiKey);

    if (import.meta.env.DEV) {
      console.log('[Analytics] Initialized in development mode');
    }

    // Flush queued events
    this.queue.forEach(({ event, properties }) => {
      this.trackInternal(event, properties);
    });
    this.queue = [];

    this.isInitialized = true;
  }

  identify(userId: string, traits?: Record<string, unknown>) {
    if (import.meta.env.DEV) {
      console.log('[Analytics] Identify:', userId, traits);
    }

    // Example: mixpanel.identify(userId);
    // Example: mixpanel.people.set(traits);
  }

  reset() {
    if (import.meta.env.DEV) {
      console.log('[Analytics] Reset');
    }

    // Example: mixpanel.reset();
  }

  track(event: string, properties?: EventProperties) {
    const enrichedProperties = {
      ...properties,
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      referrer: document.referrer,
    };

    if (!this.isInitialized) {
      this.queue.push({ event, properties: enrichedProperties });
      return;
    }

    this.trackInternal(event, enrichedProperties);
  }

  private trackInternal(event: string, properties: EventProperties) {
    if (import.meta.env.DEV) {
      console.log('[Analytics] Track:', event, properties);
    }

    // Example: mixpanel.track(event, properties);
  }

  page(name?: string, properties?: EventProperties) {
    this.track('Page View', {
      page_name: name || document.title,
      ...properties,
    });
  }
}

export const analytics = new Analytics();

// Common event names
export const EVENTS = {
  // Auth
  SIGN_IN: 'Sign In',
  SIGN_OUT: 'Sign Out',

  // Instances
  INSTANCE_CREATED: 'Instance Created',
  INSTANCE_DELETED: 'Instance Deleted',
  INSTANCE_VIEWED: 'Instance Viewed',

  // Agents
  AGENT_DISPATCHED: 'Agent Dispatched',
  AGENT_STOPPED: 'Agent Stopped',

  // Artifacts
  ARTIFACT_VIEWED: 'Artifact Viewed',
  ARTIFACT_APPROVED: 'Artifact Approved',
  ARTIFACT_REJECTED: 'Artifact Rejected',

  // UI
  MODAL_OPENED: 'Modal Opened',
  MODAL_CLOSED: 'Modal Closed',
  ERROR_DISPLAYED: 'Error Displayed',
} as const;
