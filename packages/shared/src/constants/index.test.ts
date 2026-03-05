import { describe, it, expect, afterEach } from 'vitest';
import {
  Time,
  Timeouts,
  Limits,
  RetryConfig,
  Headers,
  ContentTypes,
  Regions,
  DEFAULT_REGION,
  RegionNames,
  WsEventTypes,
  RedisChannels,
  CacheKeys,
  isDevelopment,
  isProduction,
  isTest,
  getEnvironment,
} from './index';

describe('Constants', () => {
  describe('Time', () => {
    it('has correct time values', () => {
      expect(Time.SECOND).toBe(1000);
      expect(Time.MINUTE).toBe(60 * 1000);
      expect(Time.HOUR).toBe(60 * 60 * 1000);
      expect(Time.DAY).toBe(24 * 60 * 60 * 1000);
      expect(Time.WEEK).toBe(7 * 24 * 60 * 60 * 1000);
    });
  });

  describe('Timeouts', () => {
    it('has API request timeout', () => {
      expect(Timeouts.API_REQUEST).toBe(30 * Time.SECOND);
    });

    it('has WebSocket timeouts', () => {
      expect(Timeouts.WS_PING_INTERVAL).toBe(30 * Time.SECOND);
      expect(Timeouts.WS_PONG_TIMEOUT).toBe(10 * Time.SECOND);
    });

    it('has container timeouts', () => {
      expect(Timeouts.CONTAINER_PROVISION).toBe(5 * Time.MINUTE);
      expect(Timeouts.CONTAINER_HEALTH).toBe(30 * Time.SECOND);
    });

    it('has agent timeout', () => {
      expect(Timeouts.AGENT_EXECUTION).toBe(30 * Time.MINUTE);
    });
  });

  describe('Limits', () => {
    it('has instance limits', () => {
      expect(Limits.MAX_INSTANCES_PER_USER).toBe(5);
      expect(Limits.MAX_AGENTS_PER_INSTANCE).toBe(10);
    });

    it('has content length limits', () => {
      expect(Limits.MAX_PROMPT_LENGTH).toBe(10000);
      expect(Limits.MAX_INSTANCE_NAME_LENGTH).toBe(100);
    });

    it('has pagination limits', () => {
      expect(Limits.DEFAULT_PAGE_SIZE).toBe(20);
      expect(Limits.MAX_PAGE_SIZE).toBe(100);
    });
  });

  describe('RetryConfig', () => {
    it('has default retry configuration', () => {
      expect(RetryConfig.MAX_ATTEMPTS).toBe(3);
      expect(RetryConfig.INITIAL_DELAY).toBe(1000);
      expect(RetryConfig.BACKOFF_FACTOR).toBe(2);
    });
  });

  describe('Headers', () => {
    it('has standard HTTP headers', () => {
      expect(Headers.AUTHORIZATION).toBe('Authorization');
      expect(Headers.CONTENT_TYPE).toBe('Content-Type');
      expect(Headers.REQUEST_ID).toBe('X-Request-ID');
    });
  });

  describe('ContentTypes', () => {
    it('has standard content types', () => {
      expect(ContentTypes.JSON).toBe('application/json');
      expect(ContentTypes.TEXT).toBe('text/plain');
      expect(ContentTypes.SSE).toBe('text/event-stream');
    });
  });

  describe('Regions', () => {
    it('has cloud regions', () => {
      expect(Regions.US_CENTRAL).toBe('us-central1');
      expect(Regions.US_EAST).toBe('us-east1');
      expect(Regions.EUROPE_WEST).toBe('europe-west1');
    });

    it('has default region', () => {
      expect(DEFAULT_REGION).toBe(Regions.US_CENTRAL);
    });

    it('has region names', () => {
      expect(RegionNames[Regions.US_CENTRAL]).toBe('Iowa, USA');
      expect(RegionNames[Regions.EUROPE_WEST]).toBe('Belgium, Europe');
    });
  });

  describe('WsEventTypes', () => {
    it('has client event types', () => {
      expect(WsEventTypes.SUBSCRIBE).toBe('subscribe');
      expect(WsEventTypes.UNSUBSCRIBE).toBe('unsubscribe');
      expect(WsEventTypes.AGENT_DISPATCH).toBe('agent:dispatch');
    });

    it('has server event types', () => {
      expect(WsEventTypes.INSTANCE_STATUS).toBe('instance:status');
      expect(WsEventTypes.AGENT_STATUS).toBe('agent:status');
      expect(WsEventTypes.ERROR).toBe('error');
    });
  });

  describe('RedisChannels', () => {
    it('has static channel names', () => {
      expect(RedisChannels.INSTANCE_EVENTS).toBe('instance:events');
      expect(RedisChannels.AGENT_EVENTS).toBe('agent:events');
    });

    it('generates instance log channel', () => {
      expect(RedisChannels.instanceLogs('inst-123')).toBe('instance:inst-123:logs');
    });

    it('generates agent channel', () => {
      expect(RedisChannels.agentChannel('agent-456')).toBe('agent:agent-456');
    });

    it('generates user channel', () => {
      expect(RedisChannels.userChannel('user-789')).toBe('user:user-789:notifications');
    });
  });

  describe('CacheKeys', () => {
    it('generates user session key', () => {
      expect(CacheKeys.userSession('user-123')).toBe('session:user-123');
    });

    it('generates instance status key', () => {
      expect(CacheKeys.instanceStatus('inst-456')).toBe('instance:inst-456:status');
    });

    it('generates agent status key', () => {
      expect(CacheKeys.agentStatus('agent-789')).toBe('agent:agent-789:status');
    });

    it('generates rate limit key', () => {
      expect(CacheKeys.rateLimit('user-123', 'create')).toBe('ratelimit:user-123:create');
    });
  });

  describe('Environment Functions', () => {
    const originalEnv = process.env.NODE_ENV;

    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    describe('isDevelopment', () => {
      it('returns true in development', () => {
        process.env.NODE_ENV = 'development';
        expect(isDevelopment()).toBe(true);
      });

      it('returns false in production', () => {
        process.env.NODE_ENV = 'production';
        expect(isDevelopment()).toBe(false);
      });
    });

    describe('isProduction', () => {
      it('returns true in production', () => {
        process.env.NODE_ENV = 'production';
        expect(isProduction()).toBe(true);
      });

      it('returns false in development', () => {
        process.env.NODE_ENV = 'development';
        expect(isProduction()).toBe(false);
      });
    });

    describe('isTest', () => {
      it('returns true in test', () => {
        process.env.NODE_ENV = 'test';
        expect(isTest()).toBe(true);
      });

      it('returns false in production', () => {
        process.env.NODE_ENV = 'production';
        expect(isTest()).toBe(false);
      });
    });

    describe('getEnvironment', () => {
      it('returns current environment', () => {
        process.env.NODE_ENV = 'production';
        expect(getEnvironment()).toBe('production');
      });

      it('returns development for unknown environment', () => {
        process.env.NODE_ENV = 'unknown';
        expect(getEnvironment()).toBe('development');
      });

      it('handles staging environment', () => {
        process.env.NODE_ENV = 'staging';
        expect(getEnvironment()).toBe('staging');
      });
    });
  });
});
