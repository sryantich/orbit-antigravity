/**
 * State machine utilities for managing state transitions
 */

// ============================================
// Types
// ============================================

export type StateTransition<S extends string, E extends string> = {
  from: S | S[];
  to: S;
  event: E;
};

export interface StateMachineConfig<S extends string, E extends string, C = unknown> {
  initial: S;
  states: S[];
  transitions: StateTransition<S, E>[];
  onTransition?: (from: S, to: S, event: E, context: C) => void;
  onInvalidTransition?: (from: S, event: E, context: C) => void;
}

export interface StateMachineInstance<S extends string, E extends string, C = unknown> {
  state: S;
  context: C;
  can: (event: E) => boolean;
  send: (event: E) => boolean;
  matches: (state: S) => boolean;
  getAvailableEvents: () => E[];
  reset: () => void;
}

// ============================================
// State Machine
// ============================================

/**
 * Create a state machine
 */
export function createStateMachine<S extends string, E extends string, C = undefined>(
  config: StateMachineConfig<S, E, C>,
  initialContext?: C
): StateMachineInstance<S, E, C> {
  let currentState: S = config.initial;
  let context: C = initialContext as C;

  // Build transition map for fast lookup
  const transitionMap = new Map<string, S>();
  for (const transition of config.transitions) {
    const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
    for (const from of fromStates) {
      const key = `${from}:${transition.event}`;
      transitionMap.set(key, transition.to);
    }
  }

  const can = (event: E): boolean => {
    const key = `${currentState}:${event}`;
    return transitionMap.has(key);
  };

  const send = (event: E): boolean => {
    const key = `${currentState}:${event}`;
    const nextState = transitionMap.get(key);

    if (nextState === undefined) {
      config.onInvalidTransition?.(currentState, event, context);
      return false;
    }

    const previousState = currentState;
    currentState = nextState;
    config.onTransition?.(previousState, nextState, event, context);
    return true;
  };

  const matches = (state: S): boolean => {
    return currentState === state;
  };

  const getAvailableEvents = (): E[] => {
    const events: E[] = [];
    for (const transition of config.transitions) {
      const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
      if (fromStates.includes(currentState) && !events.includes(transition.event)) {
        events.push(transition.event);
      }
    }
    return events;
  };

  const reset = (): void => {
    currentState = config.initial;
  };

  return {
    get state() {
      return currentState;
    },
    get context() {
      return context;
    },
    set context(value: C) {
      context = value;
    },
    can,
    send,
    matches,
    getAvailableEvents,
    reset,
  };
}

// ============================================
// State Machine Builder
// ============================================

/**
 * Builder for creating state machines with fluent API
 */
export class StateMachineBuilder<S extends string, E extends string, C = undefined> {
  private _initial?: S;
  private _states: S[] = [];
  private _transitions: StateTransition<S, E>[] = [];
  private _onTransition?: (from: S, to: S, event: E, context: C) => void;
  private _onInvalidTransition?: (from: S, event: E, context: C) => void;

  /**
   * Set initial state
   */
  initial(state: S): this {
    this._initial = state;
    if (!this._states.includes(state)) {
      this._states.push(state);
    }
    return this;
  }

  /**
   * Add states
   */
  states(...states: S[]): this {
    for (const state of states) {
      if (!this._states.includes(state)) {
        this._states.push(state);
      }
    }
    return this;
  }

  /**
   * Add a transition
   */
  transition(from: S | S[], event: E, to: S): this {
    this._transitions.push({ from, to, event });

    // Auto-add states
    const fromStates = Array.isArray(from) ? from : [from];
    for (const state of [...fromStates, to]) {
      if (!this._states.includes(state)) {
        this._states.push(state);
      }
    }

    return this;
  }

  /**
   * Add transition callback
   */
  onTransition(handler: (from: S, to: S, event: E, context: C) => void): this {
    this._onTransition = handler;
    return this;
  }

  /**
   * Add invalid transition callback
   */
  onInvalidTransition(handler: (from: S, event: E, context: C) => void): this {
    this._onInvalidTransition = handler;
    return this;
  }

  /**
   * Build the state machine
   */
  build(initialContext?: C): StateMachineInstance<S, E, C> {
    if (!this._initial) {
      throw new Error('Initial state is required');
    }

    return createStateMachine(
      {
        initial: this._initial,
        states: this._states,
        transitions: this._transitions,
        onTransition: this._onTransition,
        onInvalidTransition: this._onInvalidTransition,
      },
      initialContext
    );
  }
}

/**
 * Create a state machine builder
 */
export function stateMachine<
  S extends string,
  E extends string,
  C = undefined,
>(): StateMachineBuilder<S, E, C> {
  return new StateMachineBuilder<S, E, C>();
}

// ============================================
// Transition Validators
// ============================================

/**
 * Validate a transition path exists
 */
export function canTransition<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>,
  from: S,
  to: S
): boolean {
  // BFS to find path
  const visited = new Set<S>();
  const queue: S[] = [from];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === to) return true;
    if (visited.has(current)) continue;
    visited.add(current);

    for (const transition of config.transitions) {
      const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
      if (fromStates.includes(current) && !visited.has(transition.to)) {
        queue.push(transition.to);
      }
    }
  }

  return false;
}

/**
 * Find shortest path between states
 */
export function findTransitionPath<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>,
  from: S,
  to: S
): E[] | null {
  if (from === to) return [];

  // BFS with path tracking
  const visited = new Set<S>();
  const queue: Array<{ state: S; path: E[] }> = [{ state: from, path: [] }];

  while (queue.length > 0) {
    const { state: current, path } = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    for (const transition of config.transitions) {
      const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
      if (fromStates.includes(current)) {
        const newPath = [...path, transition.event];
        if (transition.to === to) {
          return newPath;
        }
        if (!visited.has(transition.to)) {
          queue.push({ state: transition.to, path: newPath });
        }
      }
    }
  }

  return null;
}

/**
 * Get all reachable states from a given state
 */
export function getReachableStates<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>,
  from: S
): S[] {
  const visited = new Set<S>();
  const queue: S[] = [from];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    for (const transition of config.transitions) {
      const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
      if (fromStates.includes(current) && !visited.has(transition.to)) {
        queue.push(transition.to);
      }
    }
  }

  return Array.from(visited);
}

/**
 * Check if a state is terminal (no outgoing transitions)
 */
export function isTerminalState<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>,
  state: S
): boolean {
  for (const transition of config.transitions) {
    const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
    if (fromStates.includes(state)) {
      return false;
    }
  }
  return true;
}

/**
 * Get all terminal states
 */
export function getTerminalStates<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>
): S[] {
  return config.states.filter((state) => isTerminalState(config, state));
}

// ============================================
// Visualization
// ============================================

/**
 * Generate Mermaid state diagram
 */
export function toMermaidDiagram<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>
): string {
  const lines: string[] = ['stateDiagram-v2'];

  // Add initial state indicator
  lines.push(`    [*] --> ${config.initial}`);

  // Add transitions
  for (const transition of config.transitions) {
    const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
    for (const from of fromStates) {
      lines.push(`    ${from} --> ${transition.to}: ${transition.event}`);
    }
  }

  // Add terminal states
  const terminals = getTerminalStates(config);
  for (const terminal of terminals) {
    lines.push(`    ${terminal} --> [*]`);
  }

  return lines.join('\n');
}

/**
 * Generate DOT graph notation
 */
export function toDotGraph<S extends string, E extends string>(
  config: StateMachineConfig<S, E, unknown>
): string {
  const lines: string[] = ['digraph StateMachine {', '    rankdir=LR;'];

  // Style for states
  lines.push('    node [shape=circle];');

  // Initial state
  lines.push(`    __start__ [shape=point];`);
  lines.push(`    __start__ -> ${config.initial};`);

  // Terminal states
  const terminals = getTerminalStates(config);
  for (const terminal of terminals) {
    lines.push(`    ${terminal} [shape=doublecircle];`);
  }

  // Transitions
  for (const transition of config.transitions) {
    const fromStates = Array.isArray(transition.from) ? transition.from : [transition.from];
    for (const from of fromStates) {
      lines.push(`    ${from} -> ${transition.to} [label="${transition.event}"];`);
    }
  }

  lines.push('}');
  return lines.join('\n');
}
