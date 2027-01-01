---
title: "Agent Panel"
description: "JARVIS OS Agent v3.0 Agent Panel: Liquid Obsidian host overlay with live thought stream, resident TypingPopup handoff, Stage 2 FastHudPill, 60fps ScreenActionOverlay, capture exclusion with click-dodge, ZMQ HITL gates, and 16 orb modes."
updated: "2027-01-01"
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
    <span class="ui-hero-badge">{{icon:palette}}16 Orb Modes</span>
  </div>
  <div class="ui-hero-title">The Agent Panel</div>
  <p>The Agent Panel is JARVIS's floating Liquid Obsidian command center — an always-on-top, non-activating overlay that shows live AgenticBrain reasoning, active tools, token counts, and unbypassable permission prompts. In v3.0, it also hosts the resident <a href="/documentation/typing-popup">Typing Popup</a> with seamless morphing handoff, alongside FastBrain's Stage 2 <code>FastHudPill</code> and the 60fps <code>ScreenActionOverlay</code>.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:psychology}}</div><h4>Live Thought Stream</h4><p>Watch AgenticBrain reasoning unfold in real time with syntax-highlighted markdown and kinetic 60fps beam rendering.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:verified_user}}</div><h4>HITL Consent Gates</h4><p>Approve, edit, or cancel outgoing Email, WhatsApp, Telegram, SMS, and phone calls before execution.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Exclusion &amp; Click-Dodge</h4><p>Excluded from GUI screen captures and automatically dodges out of the way when clicks target coordinates underneath it.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Resident Morph Handoff</h4><p>Hosts the resident TypingPopup inside the same Liquid Obsidian <code>IslandContainer</code> for smooth transitions with zero process flash.</p></div>
</div>

:::info icon=info
**Read-only by design.** You cannot type commands into the Agent Panel. Input arrives via voice, `Ctrl+Shift+Space`, `Ctrl+Shift+J`, or Telegram Remote Bot. The panel observes execution and raises approval cards when required.
:::

<figure class="screenshot-frame">
  <img src="/screenshots/ui/agent-panel-hero.png" alt="Agent Panel showing live thinking state with purple status orb, thought stream, step counter, and token count" loading="lazy">
  <figcaption><span class="badge">Live</span>Agent Panel in active thinking state — Step 03, 1.2k tokens, purple orb</figcaption>
</figure>

## What's New in v3.0 {#agent-panel-v3}

- **Resident TypingPopup handoff:** `AgentPanel.py` now hosts `TypingPopup` inside the shared `IslandContainer` / `StatusOrb` shell with non-activating Win32 flags, DPI-safe HITL sizing, and `TYPING_UPDATE` ZMQ transport.
- **Stage 2 `FastHudPill` (`48px`):** FastBrain responses and quick tool statuses render inside a compact `FastHudPill` (`core/ui/AgentPanel/widgets/FastHudPill.py`), keeping the full `TypingPopup` reserved for AgenticBrain outputs.
- **60fps `ScreenActionOverlay`:** GUI automation runs through `core/ui/AgentPanel/widgets/ScreenActionOverlay.py` with dirty-rect 60fps rendering, Bezier cursor comet trails, optical scan curtain, obsidian keycap HUD, and safety-brake warning reticles.
- **Capture exclusion & click-dodge:** `GuiTools.py` excludes overlays from capture and temporarily moves blocking overlays away from click targets (`_dodge_overlays_for_points`).
- **60fps Theme cadence & micro-SFX:** Smooth `Theme.py` updates with optional synthesized audio cues (`core/ui/sound_fx.py`, toggle with `JARVIS_UI_SFX=true`).
- **Dedicated log stream:** Subprocess output writes directly to `Data/logs/agent_panel.log` (view live with `jarvis logs --source panel`).

## When It Appears {#agent-panel-when}

- **Auto-surfaces** on AgenticBrain runs from voice, `Ctrl+Shift+J`, `Ctrl+Shift+Space`, Telegram Bot, or MCP calls
- **Stays visible** during the 4-second idle cooldown timer
- **Fades out** after 4 seconds of inactivity — unless awaiting HITL confirmation
- **Reappears** immediately on the next ZMQ update
- **Non-activating** (`Qt.Tool` + non-activating Win32 flags) — no taskbar clutter and no focus steal except when editing a confirmation card

:::warning icon=warning
The panel cannot be closed manually while the agent loop is running — it dismisses itself after completion. To shut everything down, exit JARVIS from the system tray or CLI.
:::

## The States {#agent-panel-states}

The panel cycles through four visual states, each with its own orb color, status text, and animation:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-idle.png" alt="Idle state with grey orb and neutral palette" loading="lazy"><figcaption><span class="badge">Idle</span>Neutral grey orb — ready</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thinking.png" alt="Thinking state with purple orb and thought stream" loading="lazy"><figcaption><span class="badge">Thinking</span>Purple orb, live reasoning</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-confirm.png" alt="Confirmation state with WhatsApp preview card" loading="lazy"><figcaption><span class="badge">HITL</span>WhatsApp preview card with Send/Cancel</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-done.png" alt="Done state with green checkmark" loading="lazy"><figcaption><span class="badge">Done</span>Green check, task complete</figcaption></figure>
</div>

## Anatomy of the Panel {#agent-panel-anatomy}

Seven distinct regions compose the panel:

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
| **Status Orb** | 24×24 icon reflecting current action | Per action change |
| **Status Tag** | Human-readable label ("Thinking", "Gmail") | Per action change |
| **Detail Pill** | Elided tool name (e.g., `whatsapp_send`) | Per tool call |
| **Meta Capsule** | Step counter (`step/200`) + token count | Per step |
| **Thought Stream** | Markdown-rendered reasoning | Throttled at 90ms |
| **Observation Card** | Collapsible tool result (max 90px) | Per tool result |
| **Preview Card** | DPI-safe HITL confirmation UI | Per confirmation |

## The Status Orb — 16 Action Icons {#agent-panel-orb}

Every tool category carries its own orb glyph and accent color:

<div class="ui-mode-grid">
  <div class="ui-mode-item"><div class="icon-circle">{{icon:blur_on}}</div><div class="label">Thinking</div><div class="trigger">Initial planning</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:search}}</div><div class="label">Search</div><div class="trigger">search_actions</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:manage_search}}</div><div class="label">Deep Task</div><div class="trigger">deep_research</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:terminal}}</div><div class="label">Terminal</div><div class="trigger">execute_terminal</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:code}}</div><div class="label">Python</div><div class="trigger">run_python_code</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:mouse}}</div><div class="label">GUI Control</div><div class="trigger">gui_controller</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:hub}}</div><div class="label">Memory</div><div class="trigger">memory_actions</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:folder}}</div><div class="label">Files</div><div class="trigger">file_operations</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:phone_android}}</div><div class="label">Mobile</div><div class="trigger">mobile_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:swap_horiz}}</div><div class="label">Transfer</div><div class="trigger">file_transfer_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:image}}</div><div class="label">Image Gen</div><div class="trigger">image_command</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:content_paste}}</div><div class="label">Clipboard</div><div class="trigger">clipboard_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:calendar_today}}</div><div class="label">Calendar</div><div class="trigger">calendar_action</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:desktop_windows}}</div><div class="label">Workspace</div><div class="trigger">system_controller</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:mail}}</div><div class="label">Comms</div><div class="trigger">communication</div></div>
  <div class="ui-mode-item"><div class="icon-circle">{{icon:check_circle}}</div><div class="label">Done</div><div class="trigger">step = 0</div></div>
</div>

:::info icon=info
**Cached by RGB bucket + DPR.** Static icons are pre-rendered as `QPixmap` assets for near-zero paint cost. Only live animated states re-render the halo pulse.
:::

## Color Palette — Action-Coded Theming {#agent-panel-colors}

The border gradient, ambient glow, observation bar, and orb shift per action using `ACCENT_PALETTE` in `core/ui/AgentPanel/core/Theme.py`:

<div class="color-swatch-row">
  <span class="color-swatch" style="color: #0A84FF;"><span class="dot" style="background: #0A84FF;"></span>Search</span>
  <span class="color-swatch" style="color: #FF4169;"><span class="dot" style="background: #FF4169;"></span>Deep Task</span>
  <span class="color-swatch" style="color: #3082C8;"><span class="dot" style="background: #3082C8;"></span>Python</span>
  <span class="color-swatch" style="color: #BF5AF2;"><span class="dot" style="background: #BF5AF2;"></span>Thinking</span>
  <span class="color-swatch" style="color: #FF9F0A;"><span class="dot" style="background: #FF9F0A;"></span>Workspace</span>
  <span class="color-swatch" style="color: #30D158;"><span class="dot" style="background: #30D158;"></span>Comms</span>
  <span class="color-swatch" style="color: #25D366;"><span class="dot" style="background: #25D366;"></span>WhatsApp</span>
  <span class="color-swatch" style="color: #0098EA;"><span class="dot" style="background: #0098EA;"></span>Telegram</span>
  <span class="color-swatch" style="color: #5E5CE6;"><span class="dot" style="background: #5E5CE6;"></span>GUI</span>
  <span class="color-swatch" style="color: #00D4B2;"><span class="dot" style="background: #00D4B2;"></span>Mobile</span>
  <span class="color-swatch" style="color: #FFD60A;"><span class="dot" style="background: #FFD60A;"></span>File Ops</span>
  <span class="color-swatch" style="color: #32D74B;"><span class="dot" style="background: #32D74B;"></span>Terminal</span>
  <span class="color-swatch" style="color: #FF6E8C;"><span class="dot" style="background: #FF6E8C;"></span>Clipboard</span>
  <span class="color-swatch" style="color: #F04664;"><span class="dot" style="background: #F04664;"></span>Image Gen</span>
  <span class="color-swatch" style="color: #5AC8FA;"><span class="dot" style="background: #5AC8FA;"></span>Calendar</span>
  <span class="color-swatch" style="color: #AF52DE;"><span class="dot" style="background: #AF52DE;"></span>Memory</span>
</div>

:::success icon=auto_awesome
**60fps crossfades.** Theme transitions run on the unified 60fps `Theme.py` cadence with `PreciseTimer` kinetic beams and smoothly drift back to neutral grey (`idle`) on completion.
:::

## The Thought Stream {#agent-panel-thought}

The main panel body renders live AgenticBrain reasoning as formatted markdown:

- **Fenced code blocks** with syntax highlighting (Python, JS, SQL, C++, Go, Rust, Shell)
- **Tables** with alignment detection
- **Headings, bold, italic, strikethrough**, inline code chips, and clickable links
- **Bullet + numbered lists**, nested blockquotes, and checkbox lists (`[ ]` / `[x]`)

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-code.png" alt="Thought stream showing Python code block with syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Python syntax highlighted in thought stream</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-table.png" alt="Thought stream showing a markdown table with proper formatting" loading="lazy"><figcaption><span class="badge">Table</span>Markdown table with aligned cells</figcaption></figure>
</div>

:::info icon=info
**Scroll lock & secret masking.** Auto-scroll locks if you scroll upward and releases on the next step increment. `AgenticBrain.py` masks API keys/tokens before streaming thoughts to the UI, and older content trims cleanly past 5,000 chars without breaking open code fences.
:::

## The Observation Card {#agent-panel-observation}

When a tool finishes returning an `observation`, a compact card renders below the thought stream with a 90px max height (elided cleanly), an accent-colored left bar matching the active tool, and automatic dismissal when the next thought starts.

<figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-observation.png" alt="Observation card showing test result summary with accent-colored left border" loading="lazy"><figcaption><span class="badge">Result</span>Tool observation — 12 tests passed, accent-bordered</figcaption></figure>

## Human-in-the-Loop Confirmation {#agent-panel-hitl}

When JARVIS prepares an irreversible outgoing action, the panel raises a DPI-safe confirmation card enforced directly inside `executor.py` at the ZMQ boundary.

:::danger icon=gpp_maybe
**Never bypassed.** Even if a voice command says *"just send it"*, outgoing `email_action`, `whatsapp_action`, `telegram_action`, and `mobile_action` (`send_sms`, `make_call`) always pause behind the confirmation card.
:::

### Actions that trigger the gate {#agent-panel-hitl-when}

| Platform / Scope | Tool & Action | Enforcement Mechanism | Gate Type |
| --- | --- | --- | --- |
| WhatsApp | `whatsapp_action` (`send`) | Locked recipient + inline body edit | ZMQ HITL Card |
| Telegram | `telegram_action` (`send`) | Locked recipient + inline body edit | ZMQ HITL Card |
| Email | `email_action` (`send`) | Locked recipient + inline subject & body edit | ZMQ HITL Card |
| Phone SMS | `mobile_action` (`send_sms`) | Locked number + inline SMS body edit | ZMQ HITL Card |
| Phone Call | `mobile_action` (`make_call`) | Locked number confirmation before dialing | ZMQ HITL Card |
| Risky GUI Clicks | `gui_controller` / `gui` | High-stakes targets (Delete, Uninstall, Format, Send, Pay, Logout) trigger `[SAFETY_BRAKE]` | `ask_user` Clarification |
| Terminal & Python | `execute_terminal_command`, `run_python_code` | Built-in destructive-command / safety blockers | Auto-blocked |
| Files | `file_operations` | No delete action exposed | N/A |
| Calendar & Image Gen | `calendar_action`, `image_command` | Direct API execution | Direct |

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
| Attachments | No | — |
| Platform | No | — |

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
**Focus steal on arrival.** Focusing the body editor on confirmation arrival is the only moment the Agent Panel intentionally takes keyboard focus.
:::

### The confirmation queue {#agent-panel-hitl-queue}

- Additional confirmations join an in-memory **FIFO queue** and slide in immediately once the current card is resolved.
- Queued confirmations are never auto-approved if ignored.

:::danger icon=timer
**300-second expiry.** Enforced by `executor.py` (`consume_confirmation_wait_time()` excludes wait duration from the agent loop timeout). Ignoring a card cancels the outgoing action cleanly.
:::

## Controls & Shortcuts {#agent-panel-controls}

- **Dragging:** Click and drag inside the top header zone (excluding buttons, inputs, links, and scrollbars); clamped to primary screen bounds.
- **Resizing:** 9px edge grab-zone, 22px corner grab-zone, min `440 × 160`, max `1280 × 860`.
- **Reset:** Double-click the header to restore `580 × 196` and re-center.
- **Auto-hide:** 4-second cooldown after last status update (paused during confirmations, dragging, resizing, or hover).

## Architecture — ZMQ Bridge {#agent-panel-arch}

The Agent Panel communicates over ZeroMQ (`ZmqListener.py`). In v3.0, the same bridge also carries `TYPING_UPDATE` events for the resident TypingPopup and `SCREEN_CANVAS` payloads for the overlay canvas:

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Status</span>
    <span class="arch-flow-node accent">Agent PUB :5555</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Panel SUB</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUB/SUB · status, TYPING_UPDATE &amp; SCREEN_CANVAS</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Confirm In</span>
    <span class="arch-flow-node purple">Agent PUSH :5556</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Panel PULL</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUSH/PULL · reliable</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Confirm Out</span>
    <span class="arch-flow-node">Panel PUSH</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">Agent PULL :5557</span>
    <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUSH/PULL · decision reply</span>
  </div>
</div>

| Port | Direction | Protocol | Purpose |
| --- | --- | --- | --- |
| `5555` | Agent → Panel | PUB/SUB | Status telemetry, `TYPING_UPDATE`, and `SCREEN_CANVAS` payloads |
| `5556` | Agent → Panel | PUSH/PULL | HITL confirmation requests (checked by `jarvis doctor`) |
| `5557` | Panel → Agent | PUSH/PULL | Approve/cancel replies + edited content (checked by `jarvis doctor`) |

:::success icon=speed
**Auto-recovery & batching.** The listener retries cleanly on `EADDRINUSE` so panel and agent can launch in any order, draining up to 100 status updates per cycle to keep Qt locked at 60fps.
:::

## Performance & Premium Details {#agent-panel-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Island static pixmap cache** | Caches shell shadows, gradients, and shine per size/color bucket | Cuts static frame paint cost |
| **Dirty-rect & border repaints** | Invalidates active border/cursor regions only | Smooth 60fps transitions and overlays |
| **Thought throttling** | 90ms debounce on live markdown rendering | Token streams stay fluid |
| **Icon pixmap cache** | Pre-renders 16 orb icons by RGB bucket + DPR | Near-zero orb paint overhead |
| **Fast-mode resize** | Simplifies shadow layers during active drag | Smooth resize on CPU-only PCs |
| **Isolated crash logs** | `Data/logs/agent_panel.log` + `faulthandler.log` | Clean debugging via `jarvis logs` |

## Troubleshooting the Panel {#agent-panel-trouble}

<details class="faq"><summary>Panel doesn't appear when I run a command{{icon:add}}</summary><div class="faq-body">Run <code>jarvis doctor</code> to verify ports <code>5556</code> and <code>5557</code>, then inspect live errors with <code>jarvis logs --source panel</code>. Allow <code>python.exe</code> through Windows Defender Firewall if blocked.</div></details>

<details class="faq"><summary>Panel or image preview crashed unexpectedly{{icon:add}}</summary><div class="faq-body">v3.0 fixes the Qt re-entrant document crash when displaying local images. If you hit any native crash, check <code>jarvis logs --source fault</code> (<code>Data/logs/faulthandler.log</code>) and share the trace on GitHub Issues.</div></details>

<details class="faq"><summary>Confirmation card appears but Esc doesn't cancel{{icon:add}}</summary><div class="faq-body">Click inside the confirmation editor first so focus is on the card, or use the Cancel button directly.</div></details>

<details class="faq"><summary>Text in thought stream renders Hindi boxes{{icon:add}}</summary><div class="faq-body">Ensure <code>english.ttf</code>, <code>devangri.ttf</code>, and <code>code.ttf</code> exist inside <code>Data/fonts/</code>.</div></details>