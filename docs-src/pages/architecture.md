---
title: "Architecture"
description: "JARVIS dual-brain architecture: FastBrain and AgenticBrain, 3-tier semantic router fallback chain, provider failover, and ServiceWatchdog auto-recovery."
updated: "2026-12-09"
published: "2026-11-01"
proficiency: "Advanced"
mermaid: true
---
# Architecture {#architecture}

JARVIS is resilient by design. Every layer has a fallback; every provider has a failover; every tool has a watchdog.

## Dual-brain routing {#arch-dual}

A semantic router picks the right brain for each command:

| Brain | When | Latency |
| --- | --- | --- |
| **FastBrain** | Short commands, OS toggles, casual chat | <2s |
| **AgenticBrain** | Complex engineering, comms, memory, vision | Multi-step |

## 3-tier fallback chain {#arch-fallback}

1. **Tier 1 — Semantic Router** Cloud-based; classifies intent via a fast LLM.
2. **Tier 2 — FastBrain** If the router API times out, FastBrain handles routing.
3. **Tier 3 — Local rule-based** If both fail, keyword + heuristic rules take over.

## Provider failover {#arch-providers}

Every LLM call tries `PrimaryProvider` first. On failure (timeout, rate limit, 5xx), it retries `FallbackProvider` — a completely separate OpenAI-compatible endpoint. Configure both in `.env`.

## ServiceWatchdog {#arch-watchdog}

Monitors and auto-restarts:

- STT Popup, Baileys WhatsApp server
- Mobile Bridge (`:8090`), Telegram bot
- Indexer Dashboard (`:8080`), MCP Manager
- **Unified Portal** (`:8000`) — gated on both backends being healthy

Crashes trigger a cooldown backoff. Unauthenticated services are skipped, not restarted endlessly. The Unified Portal will not restart if either backend is down.

## Proactive Scout & FastBrain reveal {#arch-proactive}

Incoming Gmail, WhatsApp, Telegram, and Google Calendar events never wake the heavy AgenticBrain just to announce a notification. Instead, structured events flow into a priority-aware queue evaluated by a lightweight **Proactive Scout**: Calendar Reminders are announced in full, while all incoming messages (including OTPs and bank alerts) emit a 1-line sender-only teaser and park their full payload in a RAM-only 20-minute Pending Inbox Buffer for sub-second tool-free FastBrain reveal. Full breakdown: [Proactive Engine](/documentation/proactive).

## Observability, Terminal UI & Multi-Process Logging {#arch-observability}

JARVIS separates human-readable terminal telemetry from full raw log traces so the main console stays clean even across parallel tool batches and 8+ background services:

- **3-Layer Console Modes:** Default mode surfaces boot status (including Voice/Mic and Proactive listener count), per-tool parallel timings and 1-line error reasons, ZMQ HITL approval waits, proactive notices, and an automatic rate-limited `ERROR`/`CRITICAL` log bridge. Pass `--verbose` for curated agent thoughts and warnings, or `--debug` for raw `RichHandler` traces.
- **Windows-Safe Multi-Process Log Isolation:** All logs live under `Data/logs/`. The core process writes to `jarvis.log` via a lock-safe rotating handler (5 MB × 3 backups) tagged with `[module]`, while spawned subprocesses write to dedicated files (`mobile_bridge.log`, `portal.log`, `baileys.log`, `agent_panel.log`, `stt_popup.log`, `faulthandler.log`) instead of `DEVNULL` — eliminating silent crashes and Windows rollover file locks.
- **Out-of-Band Live Tail:** Inspect filtered streams anytime via `jarvis logs --follow` in a side terminal or the **Live Logs** tab in the Unified Portal (`http://127.0.0.1:8000`), which connects over SSE lazily only while the tab is open.

## System flow diagram {#arch-flow}

The complete end-to-end wiring — command runtime, memory, voice interfaces, tools, and proactive services — rendered from source. Every node is clickable and jumps to its file on GitHub. Colors are action-coded: blue for runtime, amber for memory, mint for voice and interfaces, rose for tools and integrations, indigo for proactive.

```mermaid title="System Flow Diagram"
flowchart TD

subgraph group_runtime["Command Runtime"]
  node_main["Application Startup<br/>[main.py]"]
  node_handler["Command Handler<br/>[CommandHandler.py]"]
  node_processor["Command Processor<br/>[Processor.py]"]
  node_agentbrain["Agentic Brain<br/>[AgenticBrain.py]"]
  node_fastbrain["Fast Brain<br/>[FastBrain.py]"]
  node_executor["Action Executor<br/>[executor.py]"]
end

subgraph group_memory["Memory and Retrieval"]
  node_memory[("Context Memory<br/>[Memory.py]")]
  node_ltm[("Lifetime Memory<br/>[LifetimeMemory.py]")]
  node_behavior[("Behavior Patterns")]
  node_rag[("Hybrid RAG<br/>[RagEngine.py]")]
  node_indexer["Knowledge Indexer"]
end

subgraph group_voice["Voice and Interfaces"]
  node_voicein["Voice Input<br/>[stt.py]"]
  node_hotkey["Keyboard Input<br/>[HotKeyManager.py]"]
  node_remote["Telegram Remote"]
  node_tts["Speech Output<br/>[tts.py]"]
  node_ui["Desktop Interfaces"]
end

subgraph group_actions["Tools and Integrations"]
  node_tools["Native Tools"]
  node_mcp["MCP Manager<br/>[MCPManager.py]"]
  node_mobile["Mobile Bridge<br/>[server.py]"]
end

subgraph group_proactive["Proactive Services"]
  node_proactive["Proactive Agent<br/>[proactive_agent.py]"]
  node_events["Event Queue<br/>[event_queue.py]"]
  node_channels["Proactive Channels"]
end

node_user(("User"))

node_user -->|"speaks to"| node_voicein
node_user -->|"types via"| node_hotkey
node_user -->|"commands via"| node_remote
node_main -->|"starts"| node_handler
node_main -->|"starts"| node_voicein
node_voicein -->|"submits command"| node_handler
node_hotkey -->|"dispatches command"| node_handler
node_remote -->|"routes command"| node_handler
node_handler -->|"processes command"| node_processor
node_processor -->|"selects complex tasks"| node_agentbrain
node_processor -->|"selects simple tasks"| node_fastbrain
node_handler -->|"executes actions"| node_executor
node_handler -->|"records exchange"| node_memory
node_agentbrain -->|"uses memory"| node_memory
node_fastbrain -->|"uses memory"| node_memory
node_memory -->|"uses lifetime store"| node_ltm
node_memory -->|"uses patterns"| node_behavior
node_agentbrain -->|"invokes tools"| node_tools
node_fastbrain -->|"invokes tools"| node_tools
node_agentbrain -.->|"uses MCP tools"| node_mcp
node_main -->|"starts service"| node_rag
node_rag -->|"loads index settings"| node_indexer
node_main -->|"starts"| node_proactive
node_channels -->|"pushes events"| node_events
node_events -->|"batches for"| node_proactive
node_proactive -.->|"announces / teases"| node_tts
node_proactive -->|"buffers inbox"| node_memory
node_main -->|"starts service"| node_mcp
node_tools -.->|"includes bridge"| node_mobile
node_handler -.->|"speaks response"| node_tts
node_main -.->|"starts interfaces"| node_ui

click node_main "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/main.py"
click node_voicein "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/voice/stt.py"
click node_hotkey "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/main/HotKeyManager.py"
click node_remote "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/main/TelegramRemoteBot.py"
click node_handler "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/main/CommandHandler.py"
click node_processor "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Processor/Processor.py"
click node_agentbrain "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Processor/AgenticBrain.py"
click node_fastbrain "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Processor/FastBrain.py"
click node_executor "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/executor.py"
click node_memory "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Memory/Memory.py"
click node_ltm "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Memory/LifetimeMemory.py"
click node_behavior "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/Memory/BehavioralEngine.py"
click node_rag "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/brain/RagEngine.py"
click node_indexer "https://github.com/thekaifansari01/jarvis-os-agent/tree/main/core/brain/Indexer"
click node_tools "https://github.com/thekaifansari01/jarvis-os-agent/tree/main/tools"
click node_mcp "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/mcp/MCPManager.py"
click node_mobile "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/tools/MobileBridge/server.py"
click node_proactive "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/Proactive/proactive_agent.py"
click node_events "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/Proactive/event_queue.py"
click node_channels "https://github.com/thekaifansari01/jarvis-os-agent/tree/main/Proactive"
click node_tts "https://github.com/thekaifansari01/jarvis-os-agent/blob/main/core/voice/tts.py"
click node_ui "https://github.com/thekaifansari01/jarvis-os-agent/tree/main/core/ui"

classDef toneNeutral fill:#151924,stroke:#64748b,stroke-width:1.5px,color:#cbd5e1,rx:10,ry:10
classDef toneBlue fill:#0b1930,stroke:#3b82f6,stroke-width:2px,color:#93c5fd,rx:10,ry:10
classDef toneAmber fill:#241505,stroke:#f59e0b,stroke-width:2px,color:#fcd34d,rx:10,ry:10
classDef toneMint fill:#05261e,stroke:#10b981,stroke-width:2px,color:#6ee7b7,rx:10,ry:10
classDef toneRose fill:#240914,stroke:#f43f5e,stroke-width:2px,color:#fda4af,rx:10,ry:10
classDef toneIndigo fill:#120f38,stroke:#818cf8,stroke-width:2px,color:#c7d2fe,rx:10,ry:10
classDef toneTeal fill:#032820,stroke:#14b8a6,stroke-width:2px,color:#5eead4,rx:10,ry:10
classDef toneUser fill:#1e3a8a,stroke:#60a5fa,stroke-width:2.5px,color:#e0e7ff
class node_main,node_handler,node_processor,node_agentbrain,node_fastbrain,node_executor toneBlue
class node_user toneUser
class node_memory,node_ltm,node_behavior,node_rag,node_indexer toneAmber
class node_voicein,node_hotkey,node_remote,node_tts,node_ui toneMint
class node_tools,node_mcp,node_mobile toneRose
class node_proactive,node_events,node_channels toneIndigo

style group_runtime fill:#3b82f61a,stroke:#3b82f666,stroke-width:1.5px,color:#93c5fd,rx:16,ry:16
style group_memory fill:#f59e0b1a,stroke:#f59e0b66,stroke-width:1.5px,color:#fcd34d,rx:16,ry:16
style group_voice fill:#10b9811a,stroke:#10b98166,stroke-width:1.5px,color:#6ee7b7,rx:16,ry:16
style group_actions fill:#f43f5e1a,stroke:#f43f5e66,stroke-width:1.5px,color:#fda4af,rx:16,ry:16
style group_proactive fill:#818cf81a,stroke:#818cf866,stroke-width:1.5px,color:#c7d2fe,rx:16,ry:16
```

Colors follow the code-level architecture: **runtime** in blue, **memory** in amber, **voice and interfaces** in mint, **tools and integrations** in rose, **proactive services** in indigo. Click any node to open its file on GitHub.
