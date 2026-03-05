# Product Requirements Document: Antigravity Cloud Orchestrator (Mobile)

## 1. Executive Summary

The Antigravity Cloud Orchestrator is a mobile-first companion platform designed to interface with Google's Antigravity agentic IDE. It allows developers to deploy headless Antigravity workspaces in lightweight Linux containers, orchestrate autonomous Gemini 3 Pro agents, and review/approve Agent Artifacts (execution plans, code diffs, browser tests) entirely from a mobile device.

## 2. Core Objectives

- **1-Click Mobile Provisioning**: Instantly spin up isolated Docker/LXC containers running a headless Antigravity backend.
- **Mission Control on the Go**: Bring the Antigravity "Manager View" to mobile. Developers act as architects, assigning high-level tasks to agents without needing a traditional desktop editor.
- **Asynchronous Artifact Review**: Provide an intuitive mobile UI for reviewing Agent Artifacts to build trust and safely unblock automated workflows.
- **Secure RPC/API Bridge**: Establish a secure, low-latency WebSocket/gRPC connection between the mobile client and the containerized Antigravity MCP (Model Context Protocol) servers.

## 3. System Architecture

### 3.1. Infrastructure Layer (Cloud/Containers)

- **Compute**: Google Cloud Run (for stateless agent tasking) or GKE Autopilot (for persistent workspaces).
- **Container Image**: A custom lightweight Debian/Alpine Linux image pre-configured with:
  - Node.js & Python environments
  - Headless Antigravity Daemon
  - xvfb / noVNC (for the browser-automation subagent)
- **Storage**: Cloud Storage for persisting Workspace state and caching Agent Artifacts (screenshots, video logs).

### 3.2. Middleware & API Bridge Layer

Since Antigravity is traditionally a desktop VS Code fork, we need an abstraction layer:

- **Session Gateway**: A Node.js/Go service that securely authenticates mobile users and routes their commands to the correct container instance.
- **Antigravity RPC Wrapper**: A translation layer that interacts with the Antigravity local APIs/Jules API to query agent status, fetch artifact JSONs, and send Approve / Reject signals.
- **MCP (Model Context Protocol) Proxy**: Exposes connected database contexts (BigQuery, AlloyDB) to the mobile view so users can attach data sources to agents on the fly.

### 3.3. Mobile Client Layer (Frontend)

- **Framework**: React Native / Expo (or a highly optimized PWA).
- **State Management**: Zustand or Redux for real-time WebSocket state synchronization.
- **UI/UX**: Dark-mode primary, utilizing VS Code/Antigravity design language. Deep grays (`#1e1e1e`), syntax-highlighting accent colors, and monospace typography for technical data.

## 4. Key Workflows

1. **Spawn Workspace**: User taps "New Instance" -> Backend provisions a K8s pod -> Antigravity daemon boots -> WebSocket connection established.

2. **Dispatch Agent**: User inputs a prompt (e.g., "Refactor the auth module to use OAuth2"). -> Mobile sends payload via RPC -> Antigravity spawns an agent in the container.

3. **Artifact Verification**: Agent pauses execution and generates a Plan Artifact. -> Webhook alerts mobile app. -> User views diff/plan in the UI -> Taps "Approve". -> Agent resumes coding.

4. **Browser Verification**: Agent uses the browser subagent to test the UI. -> Screenshot artifact is streamed to the mobile device for final validation.

## 5. Development Roadmap

### Phase 1: Foundation & Containerization (Weeks 1-3)

- Build the headless Antigravity Docker image.
- Deploy the Session Gateway and basic container orchestration scripts.

### Phase 2: The API Bridge (Weeks 4-6)

- Reverse-engineer/utilize Antigravity RPC to expose Agent state, Task Lists, and Artifact retrieval.
- Establish secure WebSocket tunnels.

### Phase 3: Mobile UI Implementation (Weeks 7-9)

- Develop the PWA/React Native application.
- Implement the Instances Dashboard, Agent Manager, and Artifact Review screens.

### Phase 4: Advanced Features (Weeks 10-12)

- Push notifications for Agent blocks (e.g., "Agent requires approval").
- MCP integration for attaching Cloud resources via mobile.
