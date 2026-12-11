---
title: "Agent Panel"
description: "JARVIS Agent Panel: premium always-on-top overlay with live thought stream, HITL consent gates, 16 action-coded orb modes, ZMQ bridge over ports 5555 to 5557, and performance details."
updated: "2026-12-10"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Agent Panel {#agent-panel}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Live</span>
            <span class="ui-hero-badge">{{icon:bolt}}ZMQ Powered</span>
            <span class="ui-hero-badge">{{icon:verified_user}}HITL Gates</span>
            <span class="ui-hero-badge">{{icon:palette}}16 Orb Modes</span>
          </div>
          <div class="ui-hero-title">The Agent Panel</div>
          <p>The Agent Panel is JARVIS's floating command center — a premium always-on-top overlay that shows exactly what the agent is thinking, which tool it's running, how many tokens it has consumed, and when it needs your permission before doing something irreversible. It is not a chat window. It is a live observability layer over the autonomous loop.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:psychology}}</div><h4>Live Thought Stream</h4><p>Watch reasoning unfold in real-time with syntax-highlighted markdown.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:verified_user}}</div><h4>HITL Consent Gates</h4><p>Approve, edit, or cancel every WhatsApp, Telegram, or Email before it sends.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Non-Blocking</h4><p>Panel never interrupts the agent — it's read-only until a decision is required.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:palette}}</div><h4>Action-Aware Theming</h4><p>Every tool has its own icon, color, and pulse animation.</p></div>
        </div>

:::info icon=info
**Read-only by design.** The Agent Panel is not a chat window — you can't type into it. Commands come from voice, `Ctrl+Shift+J`, or the Telegram bot. The panel observes and, when needed, asks for approval.
:::

<figure class="screenshot-frame">
          <img src="/screenshots/ui/agent-panel-hero.png" alt="Agent Panel showing live thinking state with purple status orb, thought stream, step counter, and token count" loading="lazy">
          <figcaption><span class="badge">Live</span>Agent Panel in active thinking state — Step 03, 1.2k tokens, purple orb</figcaption>
        </figure>

## When It Appears {#agent-panel-when}

- **Auto-spawns** on every agent loop start — voice command, `Ctrl+Shift+J`, Telegram bot, MCP tool call
- **Stays visible** while `hide_timer` is active (4-second idle cooldown)
- **Fades out** after 4 seconds of no activity — unless awaiting confirmation
- **Reappears** instantly on next status update
- **Never blocks** the underlying desktop — it's `Qt.Tool`, no taskbar entry, no focus steal
- **Bypasses** the 4-second timer entirely when a confirmation is pending

:::warning icon=warning
The panel cannot be "closed" manually while the agent runs — it dismisses itself. To hide permanently, stop JARVIS from the CLI.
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

Seven distinct regions compose the panel, each with a specific function:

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
| **Detail Pill** | Elided tool name (e.g., "whatsapp_send") | Per tool call |
| **Meta Capsule** | Step counter + token count | Per step |
| **Thought Stream** | Markdown-rendered reasoning | Throttled at 90ms |
| **Observation Card** | Collapsible tool result (max 90px) | Per tool result |
| **Preview Card** | HITL confirmation UI | Per confirmation |

## The Status Orb — 16 Action Icons {#agent-panel-orb}

Every tool type has its own visual identity. The orb changes icon and color to reflect what's currently happening:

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
**Cached by RGB bucket + DPR.** Static icons (`search`, `python`, etc.) are pre-rendered as QPixmaps for near-zero paint cost. Only `thinking` and `idle` are re-rendered live because they animate the halo pulse.
:::

## Color Palette — Action-Coded Theming {#agent-panel-colors}

The entire panel — border gradient, ambient glow, observation bar, orb — shifts to a per-action color. This palette is defined in `Theme.py` as `ACCENT_PALETTE`:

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
**Smooth crossfades.** Colors transition over ~1 second at 45ms per tick (18% per step). When the task finishes, the palette drifts back to neutral grey (`idle = [130,140,165]`).
:::

## The Thought Stream {#agent-panel-thought}

The main body of the panel renders the agent's live reasoning as formatted markdown. It supports:

- **Fenced code blocks** with syntax highlighting — Python, JS, SQL, C++, Go, Rust, Shell (auto-detected regex)
- **Tables** with alignment detection
- **Headings, bold, italic, strikethrough**
- **Inline code chips** and **clickable links** (open in external browser)
- **Bullet + numbered lists** with nested indentation
- **Blockquotes** (nested depth supported)
- **Checkbox lists** — `[ ]` → ☐, `[x]` → ☑

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-code.png" alt="Thought stream showing Python code block with syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Python syntax highlighted in thought stream</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-thought-table.png" alt="Thought stream showing a markdown table with proper formatting" loading="lazy"><figcaption><span class="badge">Table</span>Markdown table with aligned cells</figcaption></figure>
        </div>

:::info icon=info
**Scroll lock behavior.** Auto-scrolls to bottom unless you've manually scrolled up. Scrolling up "locks" the view; new content won't pull you down until the step counter increments. After 5,000 chars, older content is safely trimmed — mid-code-fence and mid-table cuts are auto-healed.
:::

## The Observation Card {#agent-panel-observation}

When a tool returns an `observation` string, the panel shows a dedicated card below the thought stream:

- **Max height:** 90px (elided to 155 chars)
- **Accent-colored left bar** matches current action color
- **Auto-hides** when next thought arrives or task completes
- **Separated from thought stream** by a hairline divider

<figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-observation.png" alt="Observation card showing test result summary with accent-colored left border" loading="lazy"><figcaption><span class="badge">Result</span>Tool observation — 12 tests passed, accent-bordered</figcaption></figure>

## Human-in-the-Loop Confirmation {#agent-panel-hitl}

This is the trust anchor. When the agent needs to send an irreversible action — WhatsApp message, Telegram, Email, or destructive file operation — the panel raises a premium confirmation card that **cannot be bypassed**.

:::danger icon=gpp_maybe
**Never bypassed.** Even if the user says "just do it" in the voice prompt, outgoing `email_action`, `whatsapp_action`, `telegram_action`, and `mobile_action` (`send_sms`, `make_call`) **always** raise the confirmation card. The agent cannot auto-approve its own outgoing messages or calls. This is enforced in `executor.py` at the ZMQ boundary, not in the prompt.
:::

### Actions that trigger the gate {#agent-panel-hitl-when}

| Platform / Scope | Tool & Action | Enforcement Mechanism | ZMQ HITL Card |
| --- | --- | --- | --- |
| WhatsApp | `whatsapp_action` (`send`) | Locked recipient + inline body edit | ✅ Always |
| Telegram | `telegram_action` (`send`) | Locked recipient + inline body edit | ✅ Always |
| Email | `email_action` (`send`) | Locked recipient + inline subject & body edit | ✅ Always |
| Phone SMS | `mobile_action` (`send_sms`) | Locked number + inline SMS body edit | ✅ Always |
| Phone Call | `mobile_action` (`make_call`) | Locked number confirmation before dialing | ✅ Always |
| Terminal & Python | `execute_terminal_command`, `run_python_code` | Hard auto-blocker for lethal OS/disk commands (no ZMQ card) | 🛡️ Auto-blocked |
| Files | `file_operations` | `repo_map`, `view`, `replace_block`, `create` only (delete not exposed) | — N/A |
| Calendar & Image Gen | `calendar_action`, `image_command` | Direct API execution | — Direct |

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

Each platform gets its own themed badge color:

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-whatsapp.png" alt="WhatsApp confirmation with green badge" loading="lazy"><figcaption><span class="badge" style="background: rgba(37,211,102,0.15); border-color: rgba(37,211,102,0.4); color: #25D366;">WhatsApp</span>Green badge</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-telegram.png" alt="Telegram confirmation with blue badge" loading="lazy"><figcaption><span class="badge" style="background: rgba(0,152,234,0.15); border-color: rgba(0,152,234,0.4); color: #0098EA;">Telegram</span>Blue badge</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hitl-email.png" alt="Email confirmation with orange badge and subject field" loading="lazy"><figcaption><span class="badge" style="background: rgba(255,159,10,0.15); border-color: rgba(255,159,10,0.4); color: #FF9F0A;">Email</span>Orange badge + subject</figcaption></figure>
        </div>

### What you can edit {#agent-panel-hitl-edit}

| Field | Editable | Persisted to Agent |
| --- | --- | --- |
| Recipient (To:) | ❌ No | — |
| Subject (email) | ✅ Yes | ✅ Yes |
| Body | ✅ Yes | ✅ Yes |
| Attachments | ❌ No | — |
| Platform | ❌ No | — |

:::warning icon=warning
**Recipients are locked.** You can't redirect a message to a different person from the panel — this prevents prompt-injection attacks from hijacking outgoing comms. To change recipient, cancel and re-issue the command.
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
**Focus steal on arrival.** When a confirmation appears, the panel steals focus to the body editor — you can start typing edits immediately. This is the only time the panel takes focus.
:::

### The confirmation queue {#agent-panel-hitl-queue}

- If a second confirmation arrives while one is open, it's **appended to a FIFO queue**
- Once you decide on the first, the next slides in immediately — no flash, no wait
- No hard limit — but in practice agents rarely issue more than 2 in a row
- Queue is **in-memory only** — a panel restart clears the queue
- Queued confirmations are **not auto-approved** if ignored — they stay pending

:::danger icon=timer
**300-second (5-minute) expiry.** Each confirmation has a 300-second timeout enforced by `executor.py` (not the panel), and time spent waiting for your decision is excluded from the agent loop timeout. If you don't decide in time, the agent autonomously cancels the send and reports a timeout.
:::

## Controls & Shortcuts {#agent-panel-controls}

### Dragging

- **Click and drag** anywhere in the top 62px header zone
- **Not draggable** from buttons, text areas, scrollbars, or links
- **Snaps to screen edges** — clamped to primary screen bounds
- **Position persists** across panel show/hide within the session

### Resizing

- **9px grab-zone** on all four edges
- **22px corner-zone** for diagonal resize
- **Min size:** 440 × 160
- **Max size:** 1280 × 860
- **Live layout** — thought stream re-flows as you drag

### Reset to default

<div class="kbd-chord">
          <kbd class="kbd-key">Double-click header</kbd>
          <span class="kbd-plus">→</span>
          <span style="color: var(--text-dim); font-size: 0.88rem;">Restore 580 × 196, re-center</span>
        </div>

### Auto-hide

- **4-second cooldown** after last status update
- **Suppressed** when awaiting confirmation, dragging, resizing, or hovering
- **Fades out** over 190ms and slides up 20px
- **RGB timer stops** on hide — zero background CPU

## Architecture — ZMQ Bridge {#agent-panel-arch}

The panel communicates with the agent loop over ZeroMQ sockets. Three independent channels handle the three message types:

<div class="arch-flow">
          <div class="arch-flow-row">
            <span class="arch-flow-label">Status</span>
            <span class="arch-flow-node accent">Agent PUB :5555</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node">Panel SUB</span>
            <span style="font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; color: var(--text-muted); margin-left: auto;">PUB/SUB · fire-and-forget</span>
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
| `5555` | Agent → Panel | PUB/SUB | Status updates — self-healing if panel restarts |
| `5556` | Agent → Panel | PUSH/PULL | Confirmation requests — reliable delivery |
| `5557` | Panel → Agent | PUSH/PULL | Confirmation decisions — approve/cancel + edits |

:::info icon=info
**Auto-recovery.** The listener automatically retries as the opposing socket type on `EADDRINUSE` — meaning the panel and agent can start in **any order** and still connect.
:::

:::success icon=speed
**Message batching.** The listener drains up to 100 status messages per 25ms poll cycle and only emits the latest. Even a firehose of thought tokens never floods Qt's event queue — the panel stays at 60fps.
:::

## Performance & Premium Details {#agent-panel-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Island static pixmap cache** | Shell (shadows, gradient, shine) pre-rendered once per size + color bucket | 90% paint cost eliminated on static frames |
| **Border-only repaints** | During RGB crossfades, only the 1px border region is invalidated | Constant 60fps during color transitions |
| **Thought throttling** | 90ms debounce on markdown rendering | Token streams don't jank |
| **Icon pixmap cache** | 16 mode icons cached by RGB bucket + DPR | Zero repaint cost for static orbs |
| **Markdown 4-layer cache** | HTML, line, code-line, highlight all memoized | Renders 50× faster on repeat content |
| **Smooth scroll animation** | 110ms eased, 0.65 wheel multiplier | Native-feeling, not Qt-jittery |
| **Fast-mode resize** | During interactive drag, shadows collapse to 1 layer | Resize stays fluid on 4GB RAM |
| **Elided labels** | Detail, recipient, attachment truncate with … | Never overflow, never reflow |

## Troubleshooting the Panel {#agent-panel-trouble}

<details class="faq"><summary>Panel doesn't appear when I run a command{{icon:add}}</summary><div class="faq-body">Check that ZmqListener is running (log line: <code>ZmqListener loop error</code>). Verify ports <code>5555</code>–<code>5557</code> are not firewalled. On restrictive Windows setups, allow <code>python.exe</code> through Windows Defender Firewall.</div></details>

<details class="faq"><summary>Confirmation card appears but Esc doesn't cancel{{icon:add}}</summary><div class="faq-body">Ensure focus is on the panel — click the panel first. Esc is bound to <code>preview_body_edit</code> and <code>preview_subject_input</code> only. If focus leaked elsewhere, use the Cancel button.</div></details>

<details class="faq"><summary>Panel stuck showing "Step 03" forever{{icon:add}}</summary><div class="faq-body">The agent likely crashed mid-loop. Restart JARVIS. The panel resets on the next status update with <code>step=0, action=idle</code>.</div></details>

<details class="faq"><summary>Text in thought stream is unreadable{{icon:add}}</summary><div class="faq-body">Missing <code>english.ttf</code>, <code>devangri.ttf</code>, or <code>code.ttf</code> in <code>Data/fonts/</code>. Ensure all three fonts are present. The panel falls back to Segoe UI but may render Devanagari incorrectly.</div></details>
