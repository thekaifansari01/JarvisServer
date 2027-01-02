---
title: "Agent Panel"
description: "JARVIS OS Agent v3.0 Agent Panel: Liquid Obsidian host overlay with 18 live 6-layer morph orb states, streaming markdown thought viewer, FastHudPill reply cards, 60fps ScreenActionOverlay, embedded ScreenCanvasOverlay, resident TypingPopup handoff, and 4-port ZMQ HITL gates."
updated: "2027-01-02"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Agent Panel {#agent-panel}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Live · v3.0</span>
    <span class="ui-hero-badge">{{icon:bolt}}ZMQ Powered</span>
    <span class="ui-hero-badge">{{icon:verified_user}}HITL Gates</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
    <span class="ui-hero-badge">{{icon:palette}}18 Morph States</span>
  </div>
  <div class="ui-hero-title">The Agent Panel</div>
  <p>The Agent Panel is JARVIS's floating Liquid Obsidian command center — an always-on-top, non-activating overlay that displays live AgenticBrain reasoning, active tools, token counts, and unbypassable permission prompts. In v3.0, it runs as a unified host process managing the resident <a href="/documentation/typing-popup">Typing Popup</a>, FastBrain's dual-mode <code>FastHudPill</code>, the 60fps <code>ScreenActionOverlay</code>, and the embedded <a href="/documentation/screen-canvas">Screen Canvas</a>.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:psychology}}</div><h4>Live Thought Stream</h4><p>Watch AgenticBrain reasoning stream in real time with auto-healing markdown, syntax-highlighted code cards, and kinetic 60fps borders.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:verified_user}}</div><h4>HITL Consent Gates</h4><p>Approve, edit, or cancel outgoing Email, WhatsApp, Telegram, SMS, and phone calls behind a locked-recipient ZMQ confirmation card.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Exclusion &amp; Click-Dodge</h4><p>Excluded from GUI screen captures via Win32 <code>WDA_EXCLUDEFROMCAPTURE</code> and automatically dodges out of the way of GUI click targets.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Unified Overlay Host</h4><p>Hosts <code>TypingPopup</code>, <code>FastHudPill</code>, <code>ScreenActionOverlay</code>, and <code>ScreenCanvasOverlay</code> in one shared Qt process for instant, flash-free handoffs.</p></div>
</div>

:::info icon=info
**Read-only by design.** You cannot type commands into the Agent Panel. Input arrives via voice, `Ctrl+Shift+Space`, `Ctrl+Shift+J`, or Telegram Remote Bot. The panel observes execution and only takes keyboard focus when an approval card opens for inline editing.
:::

<figure class="screenshot-frame">
  <img src="/screenshots/ui/agent-panel-hero.png" alt="Agent Panel showing live thinking state with morphing purple StatusOrb, thought stream, step counter, and token count" loading="lazy">
  <figcaption><span class="badge">Live</span>Agent Panel in active thinking state — Step 03, 1.2k tok, morphing purple StatusOrb</figcaption>
</figure>

## What's New in v3.0 {#agent-panel-v3}

- **18 live 6-layer morph orb states:** `StatusOrb.py` replaces static icons with a `30×30` 60fps vector morph engine (`620ms` quintic transitions, diagonal sheen sweeps, and state-aware scanlines across 18 distinct glyphs).
- **Dual-mode `FastHudPill` (`48px` pill → interactive reply card):** FastBrain tool statuses render inside a spring-animated `48px` click-through pill (`172–480px`) that expands smoothly into a `320–504px` interactive reply card with live streaming cursor, mood badge, and Copy/Close buttons.
- **Unified 4-overlay host (`AgentPanel.py`):** Hosts `FastHudPill`, `ScreenActionOverlay`, embedded `ScreenCanvasOverlay`, and resident `TypingPopup` inside one non-activating PyQt5 process with zero process flash during handoffs.
- **60fps `ScreenActionOverlay`:** Dirty-region rendered GUI feedback featuring window-tracking corner brackets, Bezier cursor comet trails, click/drag/scroll ripples, optical scan curtains, obsidian keycap HUDs, and `[SAFETY_BRAKE]` warning reticles.
- **Tri-color Liquid Obsidian theme & micro-SFX:** Action-coded tri-color gradients (`Theme.py`), kinetic top-edge light beams, completion sweep waves, and optional synthesized UI cues (`core/ui/sound_fx.py`, toggle with `JARVIS_UI_SFX=true`).
- **Capture exclusion & click-dodge:** Native `WDA_EXCLUDEFROMCAPTURE` hides overlays from screenshots, while `GuiTools.py` temporarily shifts blocking overlays away from target coordinates (`_dodge_overlays_for_points`).
- **Isolated panel & fault logs:** Subprocess output streams to `Data/logs/agent_panel.log` (live tail via `jarvis logs --source panel`; native traces in `faulthandler.log`).

## Hosted Companion Overlays {#agent-panel-overlays}

Rather than spawning separate Python processes for every visual surface, `AgentPanel.py` instantiates and coordinates four companion overlays over one shared ZMQ listener. See [UI Comparison](/documentation/ui-comparison) for how each surface fits into daily workflows.

| Overlay | Module | Mode &amp; Behavior | ZMQ Topic |
| --- | --- | --- | --- |
| **FastHudPill** | `widgets/FastHudPill.py` | Click-through `48px` spring pill (`172–480px`) for FastBrain status whispers and optical spark recoil; morphs into an interactive `320–504px` reply card with streaming cursor, mood badge, Copy/Close, and hover-to-pause timer (`5.5–14s`) | `FAST_UPDATE` |
| **ScreenActionOverlay** | `widgets/ScreenActionOverlay.py` | Full-screen click-through, dirty-region 60fps overlay for window/screen aura, Bezier cursor comets, click/type/drag/scroll FX, scan curtain, hotkey keycap HUD, and `[SAFETY_BRAKE]` reticles | `GUI_OVERLAY` |
| **ScreenCanvasOverlay** | `widgets/ScreenCanvasOverlay.py` | Embedded DWM-composited drawing canvas for shapes, spotlights, callout cards, diagrams, widgets, and images; supports `Ctrl+Shift+X` clear and `Esc×2` spotlight dismiss ([Screen Canvas docs](/documentation/screen-canvas)) | `SCREEN_CANVAS` (+ `:5558` feedback) |
| **TypingPopup** | `core/ui/Popup/PopupUI.py` | Resident voice/text response popup receiving geometry handoff directly from the Agent Panel with zero flash ([Typing Popup docs](/documentation/typing-popup)) | `TYPING_UPDATE` |

## When It Appears {#agent-panel-when}

- **Auto-surfaces** on AgenticBrain runs triggered by voice, `Ctrl+Shift+J`, `Ctrl+Shift+Space`, Telegram Bot, or MCP calls
- **Holds during completion:** Stays visible for **2.4 seconds** (`2400ms`) after task completion (`step == 0`) with a completion light-wave sweep
- **Hover &amp; interaction pause:** If your cursor is over the panel, or while dragging/resizing, auto-hide defers in **4-second** (`4000ms`) intervals — and never auto-hides while awaiting HITL confirmation
- **Instant handoff:** Slides out smoothly (`140ms` fast handoff) when handing control to the resident `TypingPopup`, and hides `FastHudPill` immediately whenever an AgenticBrain run starts
- **Non-activating** (`Qt.Tool` + `WS_EX_NOACTIVATE` + `WS_EX_TOOLWINDOW`) — zero taskbar clutter and zero focus steal except when editing a confirmation card

:::warning icon=warning
The panel cannot be closed manually while the agent loop is running — it dismisses itself after completion. To shut everything down, exit JARVIS from the system tray or [CLI](/documentation/cli).
:::

## The States {#agent-panel-states}

The panel transitions smoothly across four primary lifecycle states, each with its own tri-color accent, morphing orb geometry, and motion cadence:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-idle.png" alt="Idle state with cyan Infinity-J StatusOrb and ambient glow" loading="lazy"><figcaption><span class="badge">Idle</span>Cyan Infinity-J orb — ready</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thinking.png" alt="Thinking state with purple orbital StatusOrb and live thought stream" loading="lazy"><figcaption><span class="badge">Thinking</span>Purple orbital orb, live reasoning</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-confirm.png" alt="Confirmation state with emerald HITL lock orb and WhatsApp preview card" loading="lazy"><figcaption><span class="badge">HITL</span>WhatsApp preview card with Send/Cancel</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-done.png" alt="Done state with green verified checkmark orb" loading="lazy"><figcaption><span class="badge">Done</span>Green verified orb, task complete</figcaption></figure>
</div>

## Anatomy of the Panel {#agent-panel-anatomy}

Seven distinct regions compose the Liquid Obsidian shell, separated from the body by a chromatic hairline gradient:

<div class="shot-annotated">
  <img src="/screenshots/ui/agent-panel-anatomy.png" alt="Agent Panel anatomy with numbered pins overlaid on screenshot" loading="lazy">
  <span class="pin" style="top: 12%; left: 6%;">1</span>
  <span class="pin" style="top: 12%; left: 22%;">2</span>
  <span class="pin" style="top: 12%; left: 40%;">3</span>
  <span class="pin" style="top: 12%; left: 78%;">4</span>
  <span class="pin" style="top: 45%; left: 50%;">5</span>
  <span class="pin" style="top: 75%; left: 50%;">6</span>
  <span class="pin" style="top: 90%; left: 50%;">7</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Status Orb</li>
  <li><span class="num">2</span>Status Tag</li>
  <li><span class="num">3</span>Detail Pill</li>
  <li><span class="num">4</span>Meta Capsule</li>
  <li><span class="num">5</span>Thought Stream</li>
  <li><span class="num">6</span>Observation Card</li>
  <li><span class="num">7</span>Preview Card</li>
</ul>

| Region | Purpose | Updates |
| --- | --- | --- |
| **Status Orb** | `30×30` 6-layer live vector morph widget (`StatusOrb.py`) | 60fps continuous + `620ms` morph |
| **Status Tag** | Human-readable label (`Thinking`, `Gmail`, `Web Search +1`) | Per action change |
| **Detail Pill** | Action-tinted pill with elided detail (hidden during `THINKING` / `Done`) | Per tool call |
| **Meta Capsule** | Pulsing live dot + step label (`Step 01` / `Done`) + token count (`1.2k tok`) | Per step &amp; token update |
| **Thought Stream** | Auto-healing markdown reasoning inside `ThoughtViewer` | Throttled at `90ms` |
| **Observation Card** | Compact tool result card (`32–84px`, 155-char cap) with glowing dot &amp; top hairline | Per tool result |
| **Preview Card** | Translucent glass HITL confirmation card (`_GlassPreviewCard`) | Per confirmation |

## The Status Orb — 18 Live Morph States {#agent-panel-orb}

Every tool category and lifecycle phase morphs smoothly between 6 vector layers inside `StatusOrb.py`. Multi-tool turns (`tool_a | tool_b`) display the primary tool's orb with a `+N` counter on the status tag:

<div class="ui-mode-grid">
  <div class="ui-mode-item"><div class="icon-circle">{{icon:smart_toy}}</div><div class="label">Idle</div><div class="trigger">Infinity-J · standby</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:blur_on}}</div><div class="label">Thinking</div><div class="trigger">THINKING / planning</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:lock}}</div><div class="label">HITL Gate</div><div class="trigger">Awaiting approval</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:check_circle}}</div><div class="label">Verified</div><div class="trigger">Done · step = 0</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:search}}</div><div class="label">Web Search</div><div class="trigger">search_actions</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:manage_search}}</div><div class="label">Deep Research</div><div class="trigger">deep_research / ABORT</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:terminal}}</div><div class="label">Terminal</div><div class="trigger">execute_terminal_command</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:code}}</div><div class="label">Python Engine</div><div class="trigger">run_python_code</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:mouse}}</div><div class="label">Screen Control</div><div class="trigger">gui_controller</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:hub}}</div><div class="label">Memory Graph</div><div class="trigger">memory_actions</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:folder}}</div><div class="label">Files &amp; Code</div><div class="trigger">file_operations</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:phone_android}}</div><div class="label">Mobile Bridge</div><div class="trigger">mobile_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:swap_horiz}}</div><div class="label">Wi-Fi Transfer</div><div class="trigger">file_transfer_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:image}}</div><div class="label">Image / Canvas</div><div class="trigger">image_command / screen_canvas</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:content_paste}}</div><div class="label">Clipboard</div><div class="trigger">clipboard_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:calendar_today}}</div><div class="label">Calendar</div><div class="trigger">calendar_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:desktop_windows}}</div><div class="label">System Control</div><div class="trigger">system_controller</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:mail}}</div><div class="label">Comms</div><div class="trigger">email / whatsapp / telegram</div></div>
</div>

:::info icon=info
**Live vector morphing, zero sprite sheets.** Each of the 18 states pre-samples 6 contours (`64` outer + `32` inner vertices) in `512×512` space and renders onto a DPR-scaled offscreen buffer at 60fps. State switches align vertex rings for minimal travel, run a `620ms` quintic morph with staggered swirl, and pause the timer automatically whenever the panel hides.
:::

## Color Palette — Tri-Color Action Theming {#agent-panel-colors}

Border gradients, ambient orb halos, detail pills, code header accents, and observation hairlines interpolate smoothly across tri-color palettes defined in `core/ui/AgentPanel/core/Theme.py` (`ACCENT_PALETTE` and `MORPH_STATES`):

<div class="color-swatch-row">
  <span class="color-swatch" style="color: #00F0FF;"><span class="dot" style="background: #00F0FF;"></span>Idle</span>
  <span class="color-swatch" style="color: #BF5AF2;"><span class="dot" style="background: #BF5AF2;"></span>Thinking</span>
  <span class="color-swatch" style="color: #00E5FF;"><span class="dot" style="background: #00E5FF;"></span>Search</span>
  <span class="color-swatch" style="color: #FF2D55;"><span class="dot" style="background: #FF2D55;"></span>Deep Task</span>
  <span class="color-swatch" style="color: #38BDF8;"><span class="dot" style="background: #38BDF8;"></span>Python / Workspace</span>
  <span class="color-swatch" style="color: #10B981;"><span class="dot" style="background: #10B981;"></span>Comms / HITL</span>
  <span class="color-swatch" style="color: #25D366;"><span class="dot" style="background: #25D366;"></span>WhatsApp</span>
  <span class="color-swatch" style="color: #0098EA;"><span class="dot" style="background: #0098EA;"></span>Telegram</span>
  <span class="color-swatch" style="color: #FF9F0A;"><span class="dot" style="background: #FF9F0A;"></span>Email</span>
  <span class="color-swatch" style="color: #F5A623;"><span class="dot" style="background: #F5A623;"></span>Fast GUI</span>
  <span class="color-swatch" style="color: #E2E8F0;"><span class="dot" style="background: #E2E8F0;"></span>Agentic GUI</span>
  <span class="color-swatch" style="color: #14B8A6;"><span class="dot" style="background: #14B8A6;"></span>Mobile</span>
  <span class="color-swatch" style="color: #06B6D4;"><span class="dot" style="background: #06B6D4;"></span>Transfer</span>
  <span class="color-swatch" style="color: #F59E0B;"><span class="dot" style="background: #F59E0B;"></span>File Ops</span>
  <span class="color-swatch" style="color: #22C55E;"><span class="dot" style="background: #22C55E;"></span>Terminal</span>
  <span class="color-swatch" style="color: #60A5FA;"><span class="dot" style="background: #60A5FA;"></span>Clipboard</span>
  <span class="color-swatch" style="color: #EC4899;"><span class="dot" style="background: #EC4899;"></span>Image / Canvas</span>
  <span class="color-swatch" style="color: #818CF8;"><span class="dot" style="background: #818CF8;"></span>Calendar</span>
  <span class="color-swatch" style="color: #A855F7;"><span class="dot" style="background: #A855F7;"></span>Memory</span>
  <span class="color-swatch" style="color: #30D158;"><span class="dot" style="background: #30D158;"></span>Done</span>
</div>

:::success icon=auto_awesome
**60fps tri-color crossfades.** `IslandContainer` runs on a `16ms` `PreciseTimer` with rotating chromatic borders, a kinetic top-edge sweep beam during active execution, and a completion light-wave when `step == 0` lands.
:::

## The Thought Stream {#agent-panel-thought}

`ThoughtViewer.py` paired with `MarkdownRenderer.py` renders streaming AgenticBrain reasoning inside a frameless `QTextBrowser`:

- **Custom-painted code cards:** Fenced code blocks render inside rounded dark containers with a language header, vertical tri-color accent pill, and Dracula-inspired syntax highlighting (Python, JS/TS, SQL, C++, Go, Rust, Shell)
- **Streaming auto-healing:** Unclosed triple-backtick fences and partial markdown table rows are closed dynamically mid-stream so partial tokens never break layout
- **Rich markdown elements:** Headings (`H1–H6`), bold/italic/strikethrough, inline code chips, clickable external links, nested blockquotes, bullet/numbered lists, checkbox items (`☐` / `☑`), horizontal rules, and bordered tables
- **Smooth wheel scroll &amp; fades:** `110ms` `OutQuad` wheel scrolling with subtle top/bottom edge fades and a bottom chromatic cue bar whenever you scroll upward to read earlier reasoning

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-code.png" alt="Thought stream showing Python code block inside rounded card with syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Syntax-highlighted Python card in thought stream</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-table.png" alt="Thought stream showing a markdown table with clean bordered formatting" loading="lazy"><figcaption><span class="badge">Table</span>Bordered markdown table with inline styling</figcaption></figure>
</div>

:::info icon=info
**Scroll lock, secret masking &amp; safe trimming.** Auto-scroll locks immediately if you scroll upward (showing a subtle accent bar at the bottom edge) and releases automatically on the next step increment. `AgenticBrain.py` masks API keys/tokens before streaming, and `_trim_thought_safely` caps content at 5,000 characters while preserving open code fences and table headers.
:::

## The Observation Card {#agent-panel-observation}

When a tool returns an `observation`, `ObservationCard.py` renders a compact translucent summary card below the thought stream (`32–84px` dynamic height, truncated cleanly at 155 characters). It features a top chromatic hairline, a glowing accent dot with radial aura matching the active tool, and dismisses automatically once the next step clears or completes.

<figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-observation.png" alt="Observation card showing tool result summary with accent-colored indicator" loading="lazy"><figcaption><span class="badge">Result</span>Tool observation summary — compact, accent-coded</figcaption></figure>

## Human-in-the-Loop Confirmation {#agent-panel-hitl}

When JARVIS prepares an irreversible outgoing action, the panel raises a translucent glass confirmation card (`_GlassPreviewCard`) enforced directly inside `executor.py` at the ZMQ boundary. See [Tools](/documentation/tools) for full tool specifications.

:::danger icon=gpp_maybe
**Never bypassed.** Even if a voice command says *"just send it"*, outgoing `email_action`, `whatsapp_action`, `telegram_action`, and `mobile_action` (`send_sms`, `make_call`) always pause behind the confirmation card.
:::

### Actions that trigger the gate {#agent-panel-hitl-when}

| Platform / Scope | Tool &amp; Action | Enforcement Mechanism | Gate Type |
| --- | --- | --- | --- |
| WhatsApp | `whatsapp_action` (`send`) | Locked recipient + inline body edit | ZMQ HITL Card |
| Telegram | `telegram_action` (`send`) | Locked recipient + inline body edit | ZMQ HITL Card |
| Email | `email_action` (`send`) | Locked recipient + inline subject &amp; body edit (+ attachment chip) | ZMQ HITL Card |
| Phone SMS | `mobile_action` (`send_sms`) | Locked number + inline SMS body edit (`MESSAGE` theme) | ZMQ HITL Card |
| Phone Call | `mobile_action` (`make_call`) | Locked number confirmation before dialing (`MESSAGE` theme) | ZMQ HITL Card |
| Risky GUI Clicks | `gui_controller` / `gui` | High-stakes targets (Delete, Uninstall, Format, Send, Pay, Logout) trigger `[SAFETY_BRAKE]` reticle | `ask_user` Clarification |
| Terminal &amp; Python | `execute_terminal_command`, `run_python_code` | Built-in destructive-command / safety blockers | Auto-blocked |
| Files | `file_operations` | No delete action exposed | N/A |
| Calendar &amp; Image Gen | `calendar_action`, `image_command` | Direct API execution | Direct |

### Anatomy of the confirmation card {#agent-panel-hitl-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/agent-panel-hitl-whatsapp.png" alt="WhatsApp confirmation card with badge, recipient, editable body, and Send/Cancel buttons" loading="lazy">
  <span class="pin" style="top: 10%; left: 10%;">1</span>
  <span class="pin" style="top: 10%; left: 40%;">2</span>
  <span class="pin" style="top: 50%; left: 50%;">3</span>
  <span class="pin" style="top: 88%; left: 25%;">4</span>
  <span class="pin" style="top: 88%; left: 75%;">5</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Platform Badge</li>
  <li><span class="num">2</span>Recipient Row</li>
  <li><span class="num">3</span>Body Editor</li>
  <li><span class="num">4</span>Cancel Button</li>
  <li><span class="num">5</span>Send Now Button</li>
</ul>

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-whatsapp.png" alt="WhatsApp confirmation with green badge" loading="lazy"><figcaption><span class="badge" style="background: rgba(37,211,102,0.15); border-color: rgba(37,211,102,0.4); color: #25D366;">WhatsApp</span>Green badge</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-telegram.png" alt="Telegram confirmation with blue badge" loading="lazy"><figcaption><span class="badge" style="background: rgba(0,152,234,0.15); border-color: rgba(0,152,234,0.4); color: #0098EA;">Telegram</span>Blue badge</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-email.png" alt="Email confirmation with orange badge and subject field" loading="lazy"><figcaption><span class="badge" style="background: rgba(255,159,10,0.15); border-color: rgba(255,159,10,0.4); color: #FF9F0A;">Email</span>Orange badge + subject</figcaption></figure>
</div>

### What you can edit {#agent-panel-hitl-edit}

| Field | Editable | Persisted to Agent |
| --- | --- | --- |
| Recipient (`To:`) | No (locked) | — |
| Subject (email) | Yes | Yes (tagged `[NOTE: User explicitly edited...]`) |
| Body | Yes | Yes (tagged `[NOTE: User explicitly edited...]`) |
| Attachments | No (elided read-only chip shown if attached) | — |
| Platform | No (`WHATSAPP`, `TELEGRAM`, `EMAIL`, or fallback `MESSAGE`) | — |

:::warning icon=warning
**Recipients stay locked.** You cannot redirect a queued message to another address from the card — this blocks prompt-injection hijacks. Cancel and re-issue the command to change the recipient.
:::

### Keyboard shortcuts during confirmation {#agent-panel-hitl-keys}

<div class="kbd-chord">
  <kbd class="kbd-key">Esc</kbd>
  <span class="kbd-plus">→</span>
  <span style="color: var(--text-dim); font-size: 0.88rem;">Cancel &amp; reject</span>
</div>

<div class="kbd-chord">
  <kbd class="kbd-key">Ctrl</kbd>
  <span class="kbd-plus">+</span>
  <kbd class="kbd-key">Enter</kbd>
  <span class="kbd-plus">→</span>
  <span style="color: var(--text-dim); font-size: 0.88rem;">Approve &amp; send</span>
</div>

:::info icon=info
**Interactive focus on arrival.** On confirmation arrival, the panel temporarily clears `WS_EX_NOACTIVATE`, hides any active `TypingPopup` or `ObservationCard`, and focuses the body editor. Once resolved, non-activating behavior is immediately restored.
:::

### The confirmation queue {#agent-panel-hitl-queue}

- Additional confirmations join an in-memory **FIFO queue** (`collections.deque`) and appear immediately once the current card is resolved.
- Queued confirmations are never auto-approved if ignored.

:::danger icon=timer
**300-second expiry.** Enforced by `executor.py` (`consume_confirmation_wait_time()` excludes confirmation wait duration from the agent loop timeout). Ignoring a card cancels the outgoing action cleanly.
:::

## Controls &amp; Shortcuts {#agent-panel-controls}

- **Dragging:** Click and drag from any non-interactive area of the panel (excluding buttons, text inputs, links, and scrollbars); shows an open-hand cursor in the top `68px` header zone. Position persists across updates and resets automatically if a monitor disconnects.
- **Resizing:** `9px` edge grab-zone, `22px` corner grab-zone, clamped to primary screen bounds — min `440 × 160`, max `1280 × 860`.
- **Reset:** Double-click the top `68px` header zone to animate back to `580 × 196` and restore auto-sizing.
- **Auto-hide:** `2.4s` cooldown after task completion (`step == 0`), deferred in `4s` intervals while hovering, dragging, or resizing, and paused indefinitely during HITL confirmations.

## Architecture — ZMQ Bridge {#agent-panel-arch}

All five visual surfaces communicate with the agent core over four local ZeroMQ sockets inside `core/ui/AgentPanel/net/ZmqListener.py`. See [Architecture](/documentation/architecture) for the full system topology:

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Telemetry</span>
    <span class="arch-flow-node accent">Agent PUB :5555</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Panel SUB</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUB/SUB · AGENT, FAST, GUI_OVERLAY, TYPING &amp; SCREEN_CANVAS</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Confirm In</span>
    <span class="arch-flow-node purple">Agent PUSH :5556</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Panel PULL</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUSH/PULL · HITL requests</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Confirm Out</span>
    <span class="arch-flow-node">Panel PUSH</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">Agent PULL :5557</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUSH/PULL · decision + edits</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Canvas Sync</span>
    <span class="arch-flow-node">Panel PUSH</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node accent">Agent PULL :5558</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUSH/PULL · canvas_ready &amp; user clear events</span>
  </div>
</div>

| Port | Direction | Protocol | Purpose |
| --- | --- | --- | --- |
| `5555` | Agent → Panel | PUB/SUB | Subscribes to 5 topics: `AGENT_UPDATE`, `FAST_UPDATE`, `GUI_OVERLAY`, `TYPING_UPDATE`, `SCREEN_CANVAS` |
| `5556` | Agent → Panel | PUSH/PULL | HITL confirmation requests (bind-with-connect fallback; verified by `jarvis doctor`) |
| `5557` | Panel → Agent | PUSH/PULL | Approve/cancel replies + edited subject/body (bind-with-connect fallback; verified by `jarvis doctor`) |
| `5558` | Panel → Agent | PUSH/PULL | `canvas_ready` handshake and user dismiss feedback (`Ctrl+Shift+X` / `Esc×2`) from `ScreenCanvasOverlay` |

:::success icon=speed
**Coalesced 60fps draining &amp; order-independent startup.** Confirmation sockets bind with automatic `connect()` fallback so panel and agent can launch in any order. Each `16ms` poll cycle drains up to `120` status messages, coalescing rapid intermediate stream frames while forwarding terminal events (`step: 0`, `completed`, `target`, `hide`, `SCREEN_CANVAS`) immediately.
:::

## Performance &amp; Rendering Details {#agent-panel-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Island static pixmap cache** | Caches 5-layer shadows, background gradients, and orb bloom per size + 16-step RGB bucket + DPR | Cuts static frame paint cost dramatically |
| **Dynamic border-only repaints** | Restricts 60fps `IslandContainer` repaints to `_dynamic_region()` (outer frame + orb corner halo) | Keeps kinetic beams smooth without repainting text |
| **Dirty-region overlays** | `ScreenActionOverlay` and `ScreenCanvasOverlay` invalidate only active effect/item bounding regions | Low CPU overhead on full-screen overlays |
| **4-tier Markdown cache** | Caches full HTML (`120`), code blocks (`200`), single code lines (`2,000`), and markdown lines (`1,500`) | Fluid `90ms`-throttled token streaming |
| **Fast-mode interactive resize** | Drops to 3-layer shadows and throttles relayout to `60ms` during active resize drags | Jitter-free resizing on CPU-only PCs |
| **Offscreen DPR orb buffer** | Renders 6-layer `StatusOrb` morphs into a reusable DPR-matched `QPixmap` and stops timer on hide | Zero idle CPU when hidden |
| **DWM composited canvas** | `ScreenCanvasOverlay` uses native Win32 `BitBlt` DIB surfaces with automatic Qt translucent fallback | Tear-free multi-item canvas updates |
| **Isolated crash logs** | Dedicated `Data/logs/agent_panel.log` + `faulthandler.log` | Clean debugging via `jarvis logs` |

## Troubleshooting the Panel {#agent-panel-trouble}

<details class="faq"><summary>Panel doesn't appear when I run a command{{icon:add}}</summary><div class="faq-body">Run <code>jarvis doctor</code> to verify ports <code>5556</code> and <code>5557</code>, then inspect live errors with <code>jarvis logs --source panel</code>. Allow <code>python.exe</code> through Windows Defender Firewall if local loopback traffic is blocked.</div></details>

<details class="faq"><summary>Panel or image preview crashed unexpectedly{{icon:add}}</summary><div class="faq-body">v3.0 fixes the Qt re-entrant document crash when displaying local images. If you hit any native crash, check <code>jarvis logs --source fault</code> (<code>Data/logs/faulthandler.log</code>) and share the trace on GitHub Issues.</div></details>

<details class="faq"><summary>Confirmation card appears but Esc doesn't cancel{{icon:add}}</summary><div class="faq-body">Click inside the confirmation editor first so keyboard focus is on the card, or click the <strong>Cancel</strong> button directly.</div></details>

<details class="faq"><summary>Text in thought stream renders Hindi boxes{{icon:add}}</summary><div class="faq-body"><code>FontRegistry.py</code> loads <code>english.ttf</code>, <code>devangri.ttf</code>, and <code>code.ttf</code> from <code>Data/fonts/</code> with automatic fallback to Segoe UI / Nirmala UI / Consolas. Verify those font files exist inside <code>Data/fonts/</code>.</div></details>