import { create } from 'zustand';
import type { Agent, Instance, Artifact } from '@orbit/shared';

interface AgentState {
  instances: Instance[];
  agents: Agent[];
  artifacts: Artifact[];
  selectedInstanceId: string | null;

  setInstances: (instances: Instance[]) => void;
  addInstance: (instance: Instance) => void;
  updateInstance: (id: string, data: Partial<Instance>) => void;
  removeInstance: (id: string) => void;

  setAgents: (agents: Agent[]) => void;
  addAgent: (agent: Agent) => void;
  updateAgent: (id: string, data: Partial<Agent>) => void;

  setArtifacts: (artifacts: Artifact[]) => void;
  addArtifact: (artifact: Artifact) => void;
  updateArtifact: (id: string, data: Partial<Artifact>) => void;

  selectInstance: (id: string | null) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  instances: [],
  agents: [],
  artifacts: [],
  selectedInstanceId: null,

  setInstances: (instances) => set({ instances }),
  addInstance: (instance) =>
    set((state) => ({
      instances: [instance, ...state.instances],
    })),
  updateInstance: (id, data) =>
    set((state) => ({
      instances: state.instances.map((i) => (i.id === id ? { ...i, ...data } : i)),
    })),
  removeInstance: (id) =>
    set((state) => ({
      instances: state.instances.filter((i) => i.id !== id),
    })),

  setAgents: (agents) => set({ agents }),
  addAgent: (agent) =>
    set((state) => ({
      agents: [agent, ...state.agents],
    })),
  updateAgent: (id, data) =>
    set((state) => ({
      agents: state.agents.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),

  setArtifacts: (artifacts) => set({ artifacts }),
  addArtifact: (artifact) =>
    set((state) => ({
      artifacts: [artifact, ...state.artifacts],
    })),
  updateArtifact: (id, data) =>
    set((state) => ({
      artifacts: state.artifacts.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),

  selectInstance: (id) => set({ selectedInstanceId: id }),
}));
