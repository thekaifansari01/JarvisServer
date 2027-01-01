---
title: "UI Comparison"
description: "Side-by-side comparison of all JARVIS OS Agent v3.0 Liquid Obsidian overlays: Agent Panel, Typing Popup, FastHudPill, ScreenActionOverlay, ScreenCanvasOverlay, STT Popup, and warm Input Popup daemon."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# UI Comparison {#ui-comparison}

JARVIS v3.0 expands the desktop interface into a cohesive **Liquid Obsidian overlay suite** spanning seven specialized surfaces across isolated processes — keeping Agentic reasoning, FastBrain replies, GUI visuals, Screen Canvas graphics, voice capture, and keyboard input completely decoupled.

## Side-by-side {#ui-comparison-table}

| Surface | Direction / Role | Process &amp; IPC | Position | Click-Through | Capture Excluded |
| --- | --- | --- | --- | --- | --- |
| **Agent Panel** | AgenticBrain thoughts + HITL gates | `AgentPanel` process · ZMQ (`:5555`–`:5557`) | Top center (draggable/resizable) | No (HITL &amp; drag) | Yes + click-dodge |
| **Typing Popup** | AgenticBrain rich Markdown replies | Resident in `AgentPanel` (`TYPING_UPDATE` ZMQ) or standalone file-IPC | Top center (morphs from Agent Panel) | No (drag, copy, modal) | Yes |
| **FastHudPill** | FastBrain Stage 2 compact replies &amp; status (`48px`) | `AgentPanel` overlay widget | Top center | Passive HUD | Yes |
| **ScreenActionOverlay** | GUI automation visuals (cursor comet, scan curtain, keycap HUD, safety brake) | `AgentPanel` overlay widget | Full screen | Yes | Yes |
| **ScreenCanvasOverlay** | Dual-brain diagrams, widgets, cards, images, SVG 1.2 Tiny, tutorials | `JarvisScreenCanvas` · `SCREEN_CANVAS` ZMQ | Anchor / `norm` / `bind_hwnd` | Yes | Yes (`verify` toggle) |
| **STT Popup** | Live voice wave, dual-tone transcript, follow-up dock, queue badge | Separate process · UDP (`:5556`) | Bottom center | **Yes** | Overlay |
| **Input Popup** | Text command (`Ctrl+Shift+J`) &amp; `ask_user` clarification | Warm `--daemon` (`stdin`/`stdout` JSON + Base64 fallback) | Bottom center | No (modal) | — |

## How they connect {#ui-comparison-flow}

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Input</span>
    <span class="arch-flow-node accent">STT Popup (Voice / Ctrl+Shift+Space)</span>
    <span class="arch-flow-arrow">or</span>
    <span class="arch-flow-node accent">Input Popup (Ctrl+Shift+J)</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node purple">CommandHandler</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Fast</span>
    <span class="arch-flow-node purple">FastBrain</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">FastHudPill</span>
    <span class="arch-flow-arrow">+</span>
    <span class="arch-flow-node green">ScreenActionOverlay / ScreenCanvas</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Agentic</span>
    <span class="arch-flow-node purple">AgenticBrain</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">Agent Panel</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">Resident Typing Popup</span>
  </div>
</div>

:::success icon=check_circle
**Fault isolation.** Crashing the STT Popup or Input Popup never stops the Agent Panel or core loop. If the warm Input Popup daemon exits, `HotKeyManager.py` falls back automatically to a one-shot subprocess launch; core background UI services are supervised by `ServiceWatchdog` and write separate logs to `Data/logs/`.
:::

Alongside the overlays, JARVIS also provides the **24-bit TrueColor Terminal UI** (with `--verbose` / `--debug` modes and `jarvis logs`) and the browser-based **Unified Portal** (`[http://127.0.0.1:8000](http://127.0.0.1:8000)`) for Knowledge Indexer, Mobile Bridge, and Live Logs.

## Which input should you use? {#ui-comparison-choose}

| Scenario | Best Option |
| --- | --- |
| Hands-free everyday command | Wake word (*"Jarvis"*) or 6.5s follow-up dock |
| Quiet room or skip wake word | `Ctrl+Shift+Space` (instant voice hotkey) |
| Multi-line command, code snippet, or no-mic PC | `Ctrl+Shift+J` (warm `<30ms` Input Popup) |
| Rapid follow-up while FastBrain is still running | Speak or submit — enters FIFO **Fast Chain** (up to 8 steps) |
| Mid-run correction while AgenticBrain is executing | Speak, `Ctrl+Shift+J`, or Telegram — injects **live feedback** |
| Missing required info mid-task | `ask_user` Clarification Mode inside Input Popup |
| Away from your desk | Telegram Remote Bot (including `/silent` mode) |