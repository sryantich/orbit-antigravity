import { describe, it, expect, vi } from 'vitest';
import {
  createStateMachine,
  StateMachineBuilder,
  stateMachine,
  canTransition,
  findTransitionPath,
  getReachableStates,
  isTerminalState,
  getTerminalStates,
  toMermaidDiagram,
  toDotGraph,
  type StateMachineConfig,
} from './state-machine';

// Test state machine types
type TrafficLightState = 'red' | 'yellow' | 'green';
type TrafficLightEvent = 'timer' | 'emergency';

type OrderState = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
type OrderEvent = 'confirm' | 'ship' | 'deliver' | 'cancel';

describe('State Machine Utilities', () => {
  describe('createStateMachine', () => {
    const trafficLightConfig: StateMachineConfig<TrafficLightState, TrafficLightEvent> = {
      initial: 'red',
      states: ['red', 'yellow', 'green'],
      transitions: [
        { from: 'red', event: 'timer', to: 'green' },
        { from: 'green', event: 'timer', to: 'yellow' },
        { from: 'yellow', event: 'timer', to: 'red' },
        { from: ['red', 'green', 'yellow'], event: 'emergency', to: 'red' },
      ],
    };

    it('creates machine with initial state', () => {
      const machine = createStateMachine(trafficLightConfig);
      expect(machine.state).toBe('red');
    });

    it('transitions on valid events', () => {
      const machine = createStateMachine(trafficLightConfig);

      machine.send('timer');
      expect(machine.state).toBe('green');

      machine.send('timer');
      expect(machine.state).toBe('yellow');

      machine.send('timer');
      expect(machine.state).toBe('red');
    });

    it('can() checks if transition is valid', () => {
      const machine = createStateMachine(trafficLightConfig);

      expect(machine.can('timer')).toBe(true);
      expect(machine.can('emergency')).toBe(true);
    });

    it('send() returns false for invalid transitions', () => {
      const config: StateMachineConfig<'a' | 'b', 'go'> = {
        initial: 'a',
        states: ['a', 'b'],
        transitions: [{ from: 'a', event: 'go', to: 'b' }],
      };

      const machine = createStateMachine(config);
      machine.send('go');

      expect(machine.send('go')).toBe(false);
      expect(machine.state).toBe('b');
    });

    it('matches() checks current state', () => {
      const machine = createStateMachine(trafficLightConfig);

      expect(machine.matches('red')).toBe(true);
      expect(machine.matches('green')).toBe(false);
    });

    it('getAvailableEvents() returns valid events', () => {
      const machine = createStateMachine(trafficLightConfig);

      const events = machine.getAvailableEvents();
      expect(events).toContain('timer');
      expect(events).toContain('emergency');
    });

    it('reset() returns to initial state', () => {
      const machine = createStateMachine(trafficLightConfig);

      machine.send('timer');
      machine.send('timer');
      expect(machine.state).toBe('yellow');

      machine.reset();
      expect(machine.state).toBe('red');
    });

    it('calls onTransition callback', () => {
      const onTransition = vi.fn();
      const config: StateMachineConfig<TrafficLightState, TrafficLightEvent> = {
        ...trafficLightConfig,
        onTransition,
      };

      const machine = createStateMachine(config);
      machine.send('timer');

      expect(onTransition).toHaveBeenCalledWith('red', 'green', 'timer', undefined);
    });

    it('calls onInvalidTransition callback', () => {
      const onInvalidTransition = vi.fn();
      const config: StateMachineConfig<'a' | 'b', 'go'> = {
        initial: 'a',
        states: ['a', 'b'],
        transitions: [{ from: 'a', event: 'go', to: 'b' }],
        onInvalidTransition,
      };

      const machine = createStateMachine(config);
      machine.send('go');
      machine.send('go'); // Invalid

      expect(onInvalidTransition).toHaveBeenCalledWith('b', 'go', undefined);
    });

    it('supports context', () => {
      interface Context {
        count: number;
      }

      const config: StateMachineConfig<'a' | 'b', 'go', Context> = {
        initial: 'a',
        states: ['a', 'b'],
        transitions: [{ from: 'a', event: 'go', to: 'b' }],
        onTransition: (_from, _to, _event, ctx) => {
          ctx.count++;
        },
      };

      const machine = createStateMachine(config, { count: 0 });
      machine.send('go');

      expect(machine.context.count).toBe(1);
    });

    it('handles array of from states', () => {
      const machine = createStateMachine(trafficLightConfig);

      // From red
      machine.send('emergency');
      expect(machine.state).toBe('red');

      // From green
      machine.send('timer');
      expect(machine.state).toBe('green');
      machine.send('emergency');
      expect(machine.state).toBe('red');
    });
  });

  describe('StateMachineBuilder', () => {
    it('builds machine with fluent API', () => {
      const machine = new StateMachineBuilder<TrafficLightState, TrafficLightEvent>()
        .initial('red')
        .states('red', 'yellow', 'green')
        .transition('red', 'timer', 'green')
        .transition('green', 'timer', 'yellow')
        .transition('yellow', 'timer', 'red')
        .build();

      expect(machine.state).toBe('red');
      machine.send('timer');
      expect(machine.state).toBe('green');
    });

    it('auto-adds states from transitions', () => {
      const machine = new StateMachineBuilder<'a' | 'b' | 'c', 'next'>()
        .initial('a')
        .transition('a', 'next', 'b')
        .transition('b', 'next', 'c')
        .build();

      expect(machine.state).toBe('a');
      machine.send('next');
      expect(machine.state).toBe('b');
    });

    it('supports transition callbacks', () => {
      const onTransition = vi.fn();
      const onInvalidTransition = vi.fn();

      const machine = new StateMachineBuilder<'a' | 'b', 'go'>()
        .initial('a')
        .transition('a', 'go', 'b')
        .onTransition(onTransition)
        .onInvalidTransition(onInvalidTransition)
        .build();

      machine.send('go');
      expect(onTransition).toHaveBeenCalled();

      machine.send('go');
      expect(onInvalidTransition).toHaveBeenCalled();
    });

    it('throws if no initial state', () => {
      const builder = new StateMachineBuilder<'a', 'go'>().transition('a', 'go', 'a');

      expect(() => builder.build()).toThrow('Initial state is required');
    });

    it('supports array from states', () => {
      const machine = new StateMachineBuilder<'a' | 'b' | 'c', 'reset'>()
        .initial('a')
        .transition('a', 'reset', 'c')
        .transition(['a', 'b'], 'reset', 'c')
        .build();

      expect(machine.can('reset')).toBe(true);
    });
  });

  describe('stateMachine helper', () => {
    it('creates a builder', () => {
      const builder = stateMachine<'a' | 'b', 'go'>();
      expect(builder).toBeInstanceOf(StateMachineBuilder);
    });
  });

  describe('canTransition', () => {
    const orderConfig: StateMachineConfig<OrderState, OrderEvent> = {
      initial: 'pending',
      states: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      transitions: [
        { from: 'pending', event: 'confirm', to: 'confirmed' },
        { from: 'confirmed', event: 'ship', to: 'shipped' },
        { from: 'shipped', event: 'deliver', to: 'delivered' },
        { from: ['pending', 'confirmed'], event: 'cancel', to: 'cancelled' },
      ],
    };

    it('returns true for reachable states', () => {
      expect(canTransition(orderConfig, 'pending', 'delivered')).toBe(true);
      expect(canTransition(orderConfig, 'pending', 'cancelled')).toBe(true);
      expect(canTransition(orderConfig, 'confirmed', 'shipped')).toBe(true);
    });

    it('returns false for unreachable states', () => {
      expect(canTransition(orderConfig, 'delivered', 'pending')).toBe(false);
      expect(canTransition(orderConfig, 'cancelled', 'confirmed')).toBe(false);
    });

    it('returns true for same state', () => {
      expect(canTransition(orderConfig, 'pending', 'pending')).toBe(true);
    });
  });

  describe('findTransitionPath', () => {
    const orderConfig: StateMachineConfig<OrderState, OrderEvent> = {
      initial: 'pending',
      states: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      transitions: [
        { from: 'pending', event: 'confirm', to: 'confirmed' },
        { from: 'confirmed', event: 'ship', to: 'shipped' },
        { from: 'shipped', event: 'deliver', to: 'delivered' },
        { from: ['pending', 'confirmed'], event: 'cancel', to: 'cancelled' },
      ],
    };

    it('finds path between states', () => {
      const path = findTransitionPath(orderConfig, 'pending', 'delivered');
      expect(path).toEqual(['confirm', 'ship', 'deliver']);
    });

    it('finds shortest path', () => {
      const path = findTransitionPath(orderConfig, 'pending', 'cancelled');
      expect(path).toEqual(['cancel']);
    });

    it('returns empty array for same state', () => {
      const path = findTransitionPath(orderConfig, 'pending', 'pending');
      expect(path).toEqual([]);
    });

    it('returns null for unreachable states', () => {
      const path = findTransitionPath(orderConfig, 'delivered', 'pending');
      expect(path).toBeNull();
    });
  });

  describe('getReachableStates', () => {
    const orderConfig: StateMachineConfig<OrderState, OrderEvent> = {
      initial: 'pending',
      states: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      transitions: [
        { from: 'pending', event: 'confirm', to: 'confirmed' },
        { from: 'confirmed', event: 'ship', to: 'shipped' },
        { from: 'shipped', event: 'deliver', to: 'delivered' },
        { from: ['pending', 'confirmed'], event: 'cancel', to: 'cancelled' },
      ],
    };

    it('returns all reachable states', () => {
      const states = getReachableStates(orderConfig, 'pending');
      expect(states).toContain('pending');
      expect(states).toContain('confirmed');
      expect(states).toContain('shipped');
      expect(states).toContain('delivered');
      expect(states).toContain('cancelled');
    });

    it('returns limited states from terminal', () => {
      const states = getReachableStates(orderConfig, 'delivered');
      expect(states).toEqual(['delivered']);
    });
  });

  describe('isTerminalState', () => {
    const orderConfig: StateMachineConfig<OrderState, OrderEvent> = {
      initial: 'pending',
      states: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      transitions: [
        { from: 'pending', event: 'confirm', to: 'confirmed' },
        { from: 'confirmed', event: 'ship', to: 'shipped' },
        { from: 'shipped', event: 'deliver', to: 'delivered' },
        { from: ['pending', 'confirmed'], event: 'cancel', to: 'cancelled' },
      ],
    };

    it('returns true for terminal states', () => {
      expect(isTerminalState(orderConfig, 'delivered')).toBe(true);
      expect(isTerminalState(orderConfig, 'cancelled')).toBe(true);
    });

    it('returns false for non-terminal states', () => {
      expect(isTerminalState(orderConfig, 'pending')).toBe(false);
      expect(isTerminalState(orderConfig, 'confirmed')).toBe(false);
      expect(isTerminalState(orderConfig, 'shipped')).toBe(false);
    });
  });

  describe('getTerminalStates', () => {
    const orderConfig: StateMachineConfig<OrderState, OrderEvent> = {
      initial: 'pending',
      states: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      transitions: [
        { from: 'pending', event: 'confirm', to: 'confirmed' },
        { from: 'confirmed', event: 'ship', to: 'shipped' },
        { from: 'shipped', event: 'deliver', to: 'delivered' },
        { from: ['pending', 'confirmed'], event: 'cancel', to: 'cancelled' },
      ],
    };

    it('returns all terminal states', () => {
      const terminals = getTerminalStates(orderConfig);
      expect(terminals).toContain('delivered');
      expect(terminals).toContain('cancelled');
      expect(terminals).toHaveLength(2);
    });
  });

  describe('toMermaidDiagram', () => {
    it('generates mermaid diagram', () => {
      const config: StateMachineConfig<'a' | 'b', 'go'> = {
        initial: 'a',
        states: ['a', 'b'],
        transitions: [{ from: 'a', event: 'go', to: 'b' }],
      };

      const diagram = toMermaidDiagram(config);

      expect(diagram).toContain('stateDiagram-v2');
      expect(diagram).toContain('[*] --> a');
      expect(diagram).toContain('a --> b: go');
      expect(diagram).toContain('b --> [*]');
    });
  });

  describe('toDotGraph', () => {
    it('generates DOT graph', () => {
      const config: StateMachineConfig<'a' | 'b', 'go'> = {
        initial: 'a',
        states: ['a', 'b'],
        transitions: [{ from: 'a', event: 'go', to: 'b' }],
      };

      const dot = toDotGraph(config);

      expect(dot).toContain('digraph StateMachine');
      expect(dot).toContain('__start__ -> a');
      expect(dot).toContain('a -> b [label="go"]');
      expect(dot).toContain('b [shape=doublecircle]');
    });
  });
});
