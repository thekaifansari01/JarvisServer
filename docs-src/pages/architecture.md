---
title: "Architecture"
description: "JARVIS OS Agent v3.0 architecture: 0ms local reflexes, intent-separated semantic router, dual-brain FastBrain and 200-step AgenticBrain with Live Vision Co-Pilot, unified Mem0-style memory, Screen Canvas, sleep/wake recovery, and multi-process observability."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Advanced"
mermaid: true
---
# Architecture {#architecture}

JARVIS v3.0 is built as a resilient, multi-process desktop agent. Every command passes through the lowest-latency layer that can handle it safely, every cloud provider has a cooldown and failover path, and every background service is supervised with automatic recovery.

## Zero-hop local reflexes {#arch-reflex}

When `FAST_LOCAL_REFLEX_ENABLED=true`, deterministic OS commands bypass the LLM entirely inside `Processor.py` (`_try_local_reflex`):

- Volume (`set`, `increase`, `decrease`, `mute`, `unmute`) and brightness controls
- Screenshots, `lock`, and `sleep` actions
- Opening and closing apps (with unsaved-changes awareness via `close_any_app_detailed`)
- Clearing the Screen Canvas overlay and toggling Live Vision Co-Pilot
- Direct non-vision GUI reflexes for instant desktop shortcuts

## Dual-brain routing & Fast Chain {#arch-dual}

Commands not resolved by a local reflex enter the intent-separated router (`GenericSemanticRouter`) and route to the right brain:

| Layer | When it runs | Key behavior |
| --- | --- | --- |
| **Local Reflexes** | Simple OS toggles, app open/close, canvas clear | Zero LLM round-trip |
| **FastBrain** | Quick chat, snippet search, Fast GUI, simple `screen_draw`, proactive reveals, Live Vision Q&A | `FAST_BRAIN_MAX_TOKENS=3072`, prewarmed UI snapshot, Stage 2 `FastHudPill`, up to 6 Fast GUI steps |
| **AgenticBrain** | Multi-step engineering, comms, deep GUI, full `screen_canvas`, memory lookup, MCP, Android | Up to `AGENT_MAX_STEPS=200`, `16384` max tokens/turn, scratchpad compaction, live mid-run feedback |

If you issue another command while **FastBrain** is busy, `CommandHandler.py` queues it in a FIFO **Fast Chain** (up to 8 commands), runs them sequentially, and merges the final reply. If **AgenticBrain** is active, new input routes directly into **live mid-execution feedback** instead.

## 3-tier routing fallback chain {#arch-fallback}

1. **Tier 1 — Confident local classifier & cloud router:** Obvious routes resolve locally (`_classify_local_route_confident`). Ambiguous commands call `ROUTER_ENDPOINT` / `ROUTER_MODEL` to return structured JSON containing `route`, `english_query`, active prompt `domains`, and `intent_type` (`action`, `query`, `statement`, or `mixed`). Separating `intent_type` from routing prevents pure queries from polluting long-term memory.
2. **Tier 2 — FastBrain router failover:** If Tier 1 fails, times out, or enters cooldown, routing falls back automatically to `FAST_BRAIN_ENDPOINT` / `FAST_BRAIN_MODEL`.
3. **Tier 3 — Local heuristic fallback:** If both cloud endpoints fail, `get_local_fallback_route` chooses `FAST` or `AGENTIC` using local rules.

## AgenticBrain reliability & Live Vision {#arch-agentic}

- **Dual-provider failover:** Every Agentic call tries `PRIMARY_*` first and fails over to `FALLBACK_*` on billing/trial expiry (`402` cooldown), quota errors, permanent failures, or repeated transient errors. Both use the unified OpenAI-compatible engine.
- **Compaction & spill-to-disk:** Oversized tool outputs spill cleanly to disk (`_spill_text_to_file`), old screenshots collapse (`_collapse_old_visual_messages`), and stale tool turns compact automatically so long 200-step runs stay inside context limits.
- **Execution guards:** Wall-clock stream timeout (`min(120s, remaining_budget)`), duplicate-call checks, low-yield observation thrash guard (`_is_low_yield_observation`), secret masking (`mask_secrets_in_text`), and dynamic modular domain prompt injection (`core/brain/prompts/__init__.py`).
- **Live Screen Vision Co-Pilot:** Controlled by `LIVE_VISION_ENABLED` and `LIVE_VISION_TTL_SECONDS=90`, backed by `VisionFrameBuffer` in `GuiTools.py`. Live Vision locks strictly to your configured `FAST_BRAIN_MODEL` with no hardcoded provider override.

## ServiceWatchdog, single-instance wake & sleep recovery {#arch-watchdog}

`ServiceWatchdog` monitors and auto-restarts background services with cooldown backoff, skipping unauthenticated integrations instead of looping:

- STT Popup, Baileys WhatsApp server (`:3000`), Mobile Bridge (`:8090`), Telegram remote bot
- Indexer Dashboard (`:8080`), MCP Manager (plus sleep recovery and live config hot-reload)
- **Unified Portal** (`:8000`) — only restarts when backend dependencies are healthy

On Windows, `main.py` and the native `Data\bin\jarvis.exe` launcher add three OS-level reliability layers:

- **Single-instance Mutex + instant wake:** Re-launching `jarvis` signals `Local\JarvisOSAgent_Wake_*` to restore the existing window immediately instead of spawning duplicate processes.
- **Warm `InputPopup` daemon:** Pre-started at boot (`--daemon`) so `Ctrl+Shift+J` opens in `<30ms`.
- **Sleep/wake recovery:** A hidden `JarvisPowerMonitor` message window handles `WM_POWERBROADCAST` (`PBT_APMRESUMEAUTOMATIC` / `PBT_APMRESUMESUSPEND`) to refresh STT, TTS audio output, MCP connections, Baileys, and Telegram remote after resume.

## Proactive Scout & FastBrain reveal {#arch-proactive}

Incoming Gmail, WhatsApp, Telegram, Google Calendar, and Android events flow through a priority queue into a lightweight **Proactive Scout**. Calendar reminders announce in full, while private messages, OTPs, and bank alerts emit a 1-line sender-only teaser and store their payload in a RAM-only Pending Inbox Buffer (20-minute TTL) for fast, tool-free FastBrain reveal on confirmation. Full breakdown: [Proactive Engine](/documentation/proactive).

## Observability, Terminal UI & Multi-Process Logging {#arch-observability}

- **TrueColor Terminal UI (`terminalUi.py`):** Default mode renders the 24-bit TrueColor header, live boot matrix, per-tool timings, HITL waits, and a rate-limited `ERROR`/`CRITICAL` notice bridge. Switch modes anytime with `--verbose` (`-v`) or `--debug`.
- **Isolated Multi-Process Logs (`Data/logs/`):** Core logs rotate in `jarvis.log`, while spawned subprocesses write separately to `mobile_bridge.log`, `portal.log`, `baileys.log`, `agent_panel.log`, `stt_popup.log`, and `faulthandler.log` (native crash dumps).
- **Live Inspection:** Run `jarvis logs --follow` in a side terminal or open the lazy SSE **Live Logs** tab inside the Unified Portal (`http://127.0.0.1:8000`).

## System flow diagram {#arch-flow}

End-to-end runtime wiring rendered directly from source. Click any node to open its file or directory on GitHub.

```mermaid title="System Flow Diagram"
flowchart TD

subgraph group_runtime["Command Runtime"]
  node_launcher["Native Launcher<br/>[JarvisLauncher.cs]"]
  node_main["Application Startup<br/>[main.py]"]
  node_handler["Command Handler<br/>[CommandHandler.py]"]
  node_processor["Reflex + Router<br/>[Processor.py]"]
  node_agentbrain["Agentic Brain<br/>[AgenticBrain.py]"]
  node_fastbrain["Fast Brain + Live Vision<br/>[FastBrain.py]"]
  node_executor["Action Executor<br/>[executor.py]"]
end

subgraph group_memory["Memory and Retrieval"]
  node_memory[("Context Memory<br/>[Memory.py]")]
  node_store[("Unified Memory Store<br/>[MemoryStore.py]")]
  node_rag[("Hybrid RAG<br/>[RagEngine.py]")]
  node_indexer["Knowledge Indexer"]
end

subgraph group_voice["Voice and Overlays"]
  node_voicein["Nova-3 STT + Silero VAD<br/>[stt_engines.py]"]
  node_hotkey["Hotkeys + Warm Popup<br/>[HotKeyManager.py]"]
  node_remote["Telegram Remote"]
  node_tts["Flux TTS + Edge Fallback<br/>[tts_engines.py]"]
  node_ui["Liquid Obsidian UIs"]
end

subgraph group_actions["Tools and Integrations"]
  node_tools["Native Tools"]
  node_gui["Unified GUI Engine<br/>[GuiTools.py]"]
  node_canvas["Screen Canvas<br/>[ScreenCanvasTool.py]"]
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
node_user -->|"types / hotkey"| node_hotkey
node_user -->|"commands via"| node_remote
node_launcher -->|"launches / wakes"| node_main
node_main -->|"starts"| node_handler
node_main -->|"starts"| node_voicein
node_voicein -->|"submits command"| node_handler
node_hotkey -->|"dispatches / feedback"| node_handler
node_remote -->|"routes command"| node_handler
node_handler -->|"processes + chains"| node_processor
node_processor -->|"complex tasks"| node_agentbrain
node_processor -->|"simple + vision"| node_fastbrain
node_handler -->|"executes actions"| node_executor
node_handler -->|"records exchange"| node_memory
node_agentbrain -->|"reads context"| node_memory
node_fastbrain -->|"reads context"| node_memory
node_memory -->|"2-stage reconcile"| node_store
node_agentbrain -->|"invokes tools"| node_tools
node_fastbrain -->|"fast GUI + draw"| node_gui
node_fastbrain -->|"quick overlays"| node_canvas
node_agentbrain -->|"full studio"| node_canvas
node_tools -->|"includes"| node_gui
node_agentbrain -.->|"hot-reload MCP"| node_mcp
node_main -->|"starts service"| node_rag
node_rag -->|"loads settings"| node_indexer
node_main -->|"starts"| node_proactive
node_channels -->|"pushes events"| node_events
node_events -->|"batches for"| node_proactive
node_proactive -.->|"announces / teases"| node_tts
node_proactive -->|"buffers inbox"| node_memory
node_main -->|"starts service"| node_mcp
node_tools -.->|"includes bridge"| node_mobile
node_handler -.->|"streams speech"| node_tts
node_main -.->|"starts overlays"| node_ui

click node_launcher "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/launcher/JarvisLauncher.cs](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/launcher/JarvisLauncher.cs)"
click node_main "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/main.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/main.py)"
click node_handler "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/CommandHandler.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/CommandHandler.py)"
click node_processor "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/Processor.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/Processor.py)"
click node_agentbrain "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/AgenticBrain.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/AgenticBrain.py)"
click node_fastbrain "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/FastBrain.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Processor/FastBrain.py)"
click node_executor "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/executor.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/executor.py)"
click node_memory "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Memory/Memory.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Memory/Memory.py)"
click node_store "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Memory/MemoryStore.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/Memory/MemoryStore.py)"
click node_rag "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/RagEngine.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/brain/RagEngine.py)"
click node_indexer "[https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/core/brain/Indexer](https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/core/brain/Indexer)"
click node_voicein "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/voice/stt_engines.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/voice/stt_engines.py)"
click node_hotkey "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/HotKeyManager.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/HotKeyManager.py)"
click node_remote "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/TelegramRemoteBot.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/main/TelegramRemoteBot.py)"
click node_tts "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/voice/tts_engines.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/voice/tts_engines.py)"
click node_ui "[https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/core/ui](https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/core/ui)"
click node_tools "[https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/tools](https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/tools)"
click node_gui "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/SystemTools/GuiTools.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/SystemTools/GuiTools.py)"
click node_canvas "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/SystemTools/ScreenCanvasTool.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/SystemTools/ScreenCanvasTool.py)"
click node_mcp "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/mcp/MCPManager.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/core/mcp/MCPManager.py)"
click node_mobile "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/MobileBridge/server.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/tools/MobileBridge/server.py)"
click node_proactive "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/Proactive/proactive_agent.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/Proactive/proactive_agent.py)"
click node_events "[https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/Proactive/event_queue.py](https://github.com/thekaifansari01/Jarvis-OS-Agent/blob/main/Proactive/event_queue.py)"
click node_channels "[https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/Proactive](https://github.com/thekaifansari01/Jarvis-OS-Agent/tree/main/Proactive)"

classDef toneBlue fill:#0b1930,stroke:#3b82f6,stroke-width:2px,color:#93c5fd,rx:10,ry:10
classDef toneAmber fill:#241505,stroke:#f59e0b,stroke-width:2px,color:#fcd34d,rx:10,ry:10
classDef toneMint fill:#05261e,stroke:#10b981,stroke-width:2px,color:#6ee7b7,rx:10,ry:10
classDef toneRose fill:#240914,stroke:#f43f5e,stroke-width:2px,color:#fda4af,rx:10,ry:10
classDef toneIndigo fill:#120f38,stroke:#818cf8,stroke-width:2px,color:#c7d2fe,rx:10,ry:10
classDef toneUser fill:#1e3a8a,stroke:#60a5fa,stroke-width:2.5px,color:#e0e7ff

class node_launcher,node_main,node_handler,node_processor,node_agentbrain,node_fastbrain,node_executor toneBlue
class node_user toneUser
class node_memory,node_store,node_rag,node_indexer toneAmber
class node_voicein,node_hotkey,node_remote,node_tts,node_ui toneMint
class node_tools,node_gui,node_canvas,node_mcp,node_mobile toneRose
class node_proactive,node_events,node_channels toneIndigo

style group_runtime fill:#3b82f61a,stroke:#3b82f666,stroke-width:1.5px,color:#93c5fd,rx:16,ry:16
style group_memory fill:#f59e0b1a,stroke:#f59e0b66,stroke-width:1.5px,color:#fcd34d,rx:16,ry:16
style group_voice fill:#10b9811a,stroke:#10b98166,stroke-width:1.5px,color:#6ee7b7,rx:16,ry:16
style group_actions fill:#f43f5e1a,stroke:#f43f5e66,stroke-width:1.5px,color:#fda4af,rx:16,ry:16
style group_proactive fill:#818cf81a,stroke:#818cf866,stroke-width:1.5px,color:#c7d2fe,rx:16,ry:16
```

Colors match the subsystem boundaries: **runtime** in blue, **memory** in amber, **voice and overlays** in mint, **tools and integrations** in rose, and **proactive services** in indigo.