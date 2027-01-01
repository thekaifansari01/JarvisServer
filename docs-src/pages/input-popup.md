---
title: "Input Popup"
description: "JARVIS OS Agent v3.0 Input Popup: warm persistent --daemon command surface with <30ms Ctrl+Shift+J launch, GUI snapshot prewarm, dual-mode ask_user clarification, Fast Chain / live feedback routing, and JSON + Base64 IPC."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Input Popup {#input-popup}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Warm Daemon · v3.0</span>
    <span class="ui-hero-badge">{{icon:keyboard_command_key}}Ctrl+Shift+J</span>
    <span class="ui-hero-badge">{{icon:speed}}&lt;30ms Launch</span>
    <span class="ui-hero-badge">{{icon:help}}ask_user Clarification</span>
  </div>
  <div class="ui-hero-title">The Input Popup</div>
  <p>The Input Popup is JARVIS's dual-mode glassmorphic keyboard surface. In v3.0, it runs as a <strong>warm background daemon</strong> (<code>InputPopup.py --daemon</code>) pre-started at boot so pressing <code>Ctrl+Shift+J</code> opens it in <strong>under 30ms</strong> — while automatically prewarming the active window's GUI snapshot behind the scenes and restoring focus on submit.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Warm &lt;30ms Launch</h4><p>Pre-warmed at startup via <code>warmup_input_popup()</code> with automatic one-shot subprocess fallback if the daemon exits.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:help}}</div><h4>Clarification Mode</h4><p><code>ask_user</code> pauses AgenticBrain's timeout clock, hides STT listening, and collects missing details mid-task.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:desktop_windows}}</div><h4>GUI Snapshot Prewarm</h4><p>Captures <code>prev_hwnd</code> and triggers <code>prewarm_fast_snapshot</code> right as you hit <code>Ctrl+Shift+J</code> so Fast GUI runs immediately.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Smart Busy Routing</h4><p>Submits queue into Fast Chain when FastBrain is running, or inject directly as live mid-run feedback during AgenticBrain tasks.</p></div>
</div>

:::info icon=info
**Modal by design.** Unlike the click-through STT Popup, the Input Popup steals keyboard focus intentionally when opened so you can type immediately. When submitted or cancelled, `HotKeyManager.py` restores focus back to your previous window (`prev_hwnd`).
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-hero.png" alt="Input Popup in typing state with pulsing border, enter indicator, and text visible" loading="lazy"><figcaption><span class="badge">Live</span>Input Popup — keyboard command surface</figcaption></figure>

## The States {#input-popup-states}

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-idle.png" alt="Idle state with static border and placeholder" loading="lazy"><figcaption><span class="badge">Idle</span>Static border, placeholder text</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-typing.png" alt="Typing state with pulsing border and visible enter indicator" loading="lazy"><figcaption><span class="badge">Typing</span>Pulsing border + enter indicator</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-clarification.png" alt="Clarification mode with cyan-accented ask_user banner" loading="lazy"><figcaption><span class="badge">Clarification</span>ask_user banner, loop paused</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-multiline.png" alt="Multi-line input with auto-expanded height" loading="lazy"><figcaption><span class="badge">Multi-line</span>Auto-expanded to 5 lines</figcaption></figure>
</div>

| Trigger | State | Border | Indicator | Accent |
| --- | --- | --- | --- | --- |
| Empty | Idle | Static alpha | Hidden | `#BF5AF2` |
| 1+ chars | Typing | Pulsing glow | Visible | `#C864FC` |
| `ask_user` fired | Clarification | Cyan accent banner | Visible | `#00D4FF` |
| Cleared | Idle | Returns to static | Fades out | `#BF5AF2` |

## Anatomy of the Popup {#input-popup-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/input-popup-anatomy.png" alt="Input Popup anatomy with numbered pins" loading="lazy">
  <span class="pin" style="top: 45%; left: 6%;">1</span>
  <span class="pin" style="top: 55%; left: 45%;">2</span>
  <span class="pin" style="top: 45%; left: 92%;">3</span>
  <span class="pin" style="top: 15%; left: 50%;">4</span>
  <span class="pin" style="top: 88%; left: 50%;">5</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>JARVIS Icon</li>
  <li><span class="num">2</span>Text Input</li>
  <li><span class="num">3</span>Enter Indicator</li>
  <li><span class="num">4</span>Glass Container</li>
  <li><span class="num">5</span>Border Pulse</li>
</ul>

## The Enter Indicator {#input-popup-indicator}

A minimal 28×28 circular submit indicator fades in when at least one character is typed (hidden when empty). Clicking it submits the prompt just like pressing `Enter`.

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-indicator.png" alt="Enter indicator close-up showing circle with arrow glyph" loading="lazy"><figcaption><span class="badge">Indicator</span>Arrow-in-circle enter glyph</figcaption></figure>

## Clarification Mode — the `ask_user` channel {#input-popup-clarification}

When AgenticBrain hits a missing required parameter (a phone number, email, file path, or ambiguous choice), it calls `ask_user` instead of guessing. `HotKeyManager.py` closes any active STT follow-up window, opens the warm popup with a cyan question banner, pauses the loop timeout clock, and restores focus to your previous app after you reply.

| Behavior | Command Mode | Clarification Mode |
| --- | --- | --- |
| **Trigger** | `Ctrl+Shift+J` | AgenticBrain calls `ask_user` |
| **Question Banner** | None | Cyan banner with exact question &amp; optional placeholder |
| **Timeout** | `1800s` popup timeout | `1800s` popup timeout (wait excluded from agent loop timeout) |
| **Background STT** | Follow-up window closed &amp; hidden | Follow-up window closed &amp; hidden |
| **On submit (while idle)** | Sent to `main_command_processor` (`source="popup"`) | Returned directly as `ask_user` tool observation |
| **On submit (while busy)** | Queued in Fast Chain (FastBrain) or injected as live feedback (AgenticBrain) | Replaces any active command popup cleanly |

## Smart Input Behaviors {#input-popup-input}

| Key | Action |
| --- | --- |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Enter</kbd> | Submit text and close |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Shift + Enter</kbd> | Insert newline (multi-line commands) |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Esc</kbd> | Cancel and dismiss without submitting |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Ctrl + V</kbd> | Paste plain text (rich formatting stripped, Unicode &amp; newlines preserved) |

## Auto-Resize &amp; Layout {#input-popup-resize}

The popup grows **upward** from a fixed bottom anchor (`720px` width, positioned above the taskbar) from a compact single-line height up to `180px` max with vertical scrolling for long inputs.

<div class="storyboard">
  <div class="frame"><div class="frame-time">Line 1</div><div class="frame-desc">30px min height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 3</div><div class="frame-desc">78px height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 5</div><div class="frame-desc">126px height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 8+</div><div class="frame-desc">180px max + scroll</div></div>
</div>

## Architecture — Warm Daemon + One-Shot Fallback {#input-popup-arch}

In v3.0, `_InputPopupDaemon` in `core/main/HotKeyManager.py` keeps `InputPopup.py --daemon` alive using newline-delimited JSON over `stdin`/`stdout`, with an automatic one-shot subprocess fallback:

<div class="arch-flow">
  <div class="arch-flow-row"><span class="arch-flow-label">Boot</span><span class="arch-flow-node accent">main.py</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">InputPopup.py --daemon</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node green">{"event":"ready"}</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Summon</span><span class="arch-flow-node purple">Ctrl+Shift+J / ask_user</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">stdin JSON ("show")</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node accent">&lt;30ms appear</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Reply</span><span class="arch-flow-node green">Enter</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">stdout JSON ("result" + command_b64)</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node purple">Base64 UTF-8 decode</span></div>
</div>

```text title="One-shot fallback stdout marker"
JARVIS_CMD_B64:::<base64-encoded-utf8-command>
```

If the daemon crashes or fails to start within timeout, `_spawn_and_capture_oneshot` spawns a fresh popup automatically and parses `JARVIS_CMD_B64:::` (or legacy `JARVIS_CMD:::`). On shutdown, `main.py` calls `shutdown_input_popup()`, sending `{"cmd": "quit"}` cleanly.

## Positioning &amp; Animations {#input-popup-anim}

- Centered horizontally, bottom-anchored above the taskbar, fixed `720px` width
- Smooth fade/slide entry, pulsing active border (`1200ms` cycle), synchronized height resize, and clean fade-out exit
- Font substitution chain supports English, Devanagari, and emoji cleanly

## Performance &amp; Premium Details {#input-popup-perf}

| Technique | Impact |
| --- | --- |
| Persistent `--daemon` process | Eliminates cold Python/PyQt startup delay (`<30ms` summon) |
| Automatic `prewarm_fast_snapshot` | Foreground UIA snapshot runs asynchronously while you type |
| `AllowSetForegroundWindow` | Reliable focus handoff into the popup on Windows 10/11 |
| Base64 UTF-8 payload | Zero corruption for emojis, Hindi/Devanagari, and multiline text |
| One-shot fallback | Resilient even if the daemon process is killed externally |

## Troubleshooting {#input-popup-trouble}

<details class="faq"><summary>Ctrl+Shift+J doesn't open the popup{{icon:add}}</summary><div class="faq-body">Another app may already hold the global hotkey, or hotkey registration failed at boot. Check <code>jarvis logs --warnings</code> for <code>Hotkey</code> warnings.</div></details>

<details class="faq"><summary>Popup takes a second to open instead of feeling instant{{icon:add}}</summary><div class="faq-body">If the warm daemon exited, JARVIS falls back to one-shot subprocess launch automatically. Check <code>jarvis logs --grep "InputPopup"</code> for daemon stderr output and restart JARVIS to restore the warm daemon.</div></details>

<details class="faq"><summary>Popup opens behind another window or I can't type{{icon:add}}</summary><div class="faq-body">Windows focus rules can block elevation-mismatched foreground switches. Click inside the text field once, or make sure the target app and JARVIS run at the same privilege level.</div></details>

<details class="faq"><summary>Multi-line input stops expanding{{icon:add}}</summary><div class="faq-body">The input box caps visually at <code>180px</code> with vertical scrolling — all extra lines are still captured and Base64-encoded safely on submit.</div></details>