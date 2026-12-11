---
title: "Input Popup"
description: "JARVIS Input Popup: Ctrl+Shift+J keyboard command surface with pulse-on-type animation, auto-height growth, Base64-safe subprocess IPC, and paste sanitization."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Input Popup {#input-popup}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Dual-Mode</span>
            <span class="ui-hero-badge">{{icon:keyboard_command_key}}Ctrl+Shift+J</span>
            <span class="ui-hero-badge">{{icon:help}}ask_user Clarification</span>
            <span class="ui-hero-badge">{{icon:code}}Subprocess IPC</span>
          </div>
          <div class="ui-hero-title">The Input Popup</div>
          <p>The Input Popup is JARVIS's dual-mode glassmorphic command surface. In <strong>Command Mode</strong>, it appears at the bottom of your screen when you press Ctrl+Shift+J, accepts a text command, and closes with Enter. In <strong>Clarification Mode</strong>, it's summoned automatically by the AgenticBrain's <code>ask_user</code> tool when critical parameters are missing mid-mission — pausing the loop timeout, muting background STT, and pinning your answer to confirmed facts without restarting the loop.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Global Hotkey</h4><p>Ctrl+Shift+J from anywhere in Windows.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:help}}</div><h4>Clarification Mode</h4><p><code>ask_user</code> pauses the loop and asks you instead of guessing.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:auto_awesome}}</div><h4>Pulse-on-Type</h4><p>Border glows purple when text is entered.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:check_circle}}</div><h4>Enter to Send</h4><p>Shift+Enter for newline, Enter to submit.</p></div>
        </div>

:::info icon=info
**Modal by design.** Unlike the STT Popup (which is click-through), the Input Popup is modal — it steals focus and blocks interaction with the app underneath until you send, answer, or cancel. This is intentional: you're committing to a command or a clarification answer, not accidentally pressing a hotkey.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-hero.png" alt="Input Popup in typing state with pulsing border, enter indicator, and text visible" loading="lazy"><figcaption><span class="badge">Live</span>Input Popup — keyboard command surface</figcaption></figure>

## The States {#input-popup-states}

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-idle.png" alt="Idle state with static border and placeholder" loading="lazy"><figcaption><span class="badge">Idle</span>Static border, "What do you need?" placeholder</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-typing.png" alt="Typing state with pulsing border and visible enter indicator" loading="lazy"><figcaption><span class="badge">Typing</span>Pulsing border + enter indicator</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-clarification.png" alt="Clarification mode with cyan-accented ask_user banner" loading="lazy"><figcaption><span class="badge">Clarification</span>ask_user banner, loop paused</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-multiline.png" alt="Multi-line input with auto-expanded height" loading="lazy"><figcaption><span class="badge">Multi-line</span>Auto-expanded to 5 lines</figcaption></figure>
        </div>

| Trigger | State | Border | Indicator | Accent |
| --- | --- | --- | --- | --- |
| Empty | Idle | Static 100 alpha | Hidden (0%) | `#BF5AF2` |
| 1+ chars | Typing | Pulsing 100–190 alpha | Visible (95%) | `#C864FC` |
| ask_user fired | Clarification | Cyan static accent | Visible (95%) | `#00D4FF` |
| Cleared | Idle | Returns to static | Fades to 0% | `#BF5AF2` |

:::success icon=check_circle
**Pulse animation** (1200ms up + 1200ms down loop) is subtle but unmistakable — your eye locks onto the popup when text is entered. It signals "I'm ready, send me" without needing a button press.
:::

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

A circular indicator that appears when text is entered:

- **28×28 circle** with two nested glow rings
- **Arrow-in-circle glyph** — stylized ↵ rendered as path
- **Hidden when empty** — 0% opacity
- **Appears when 1+ chars typed** — 95% opacity, 400ms fade-in
- **Pulses color** with the container's accent
- **Click it** to submit (same as Enter)

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-indicator.png" alt="Enter indicator close-up showing circle with arrow glyph" loading="lazy"><figcaption><span class="badge">Indicator</span>Arrow-in-circle enter glyph</figcaption></figure>

:::info icon=info
**Only button.** The enter indicator is the popup's only button — no Send/Cancel buttons here, unlike the Agent Panel's HITL cards. Intentional minimalism — you shouldn't have to aim your mouse to send a text command.
:::

## Clarification Mode — the ask_user channel {#input-popup-clarification}

Mid-task, the AgenticBrain sometimes hits a hard stop: it needs a specific phone number, a file path, or a design choice that no amount of reasoning can invent. Instead of hallucinating a value, it calls `ask_user`. The Input Popup is summoned automatically in Clarification Mode — a cyan-accented variant of the same glassmorphic island.

| Behavior | Command Mode | Clarification Mode |
| --- | --- | --- |
| **Trigger** | User presses `Ctrl+Shift+J` | AgenticBrain calls `ask_user` |
| **Banner** | None | Cyan-accented question banner showing the agent's exact question |
| **Loop timeout** | Normal | Paused while you type |
| **Background STT** | Active | Muted (no accidental voice injection) |
| **Answer destination** | Router → FastBrain or AgenticBrain | Current step Observation + `<Confirmed_Facts>` block, then loop resumes |
| **Restart required** | — | No — loop continues from the same step |

:::success icon=check_circle
**Ask, don't guess.** When the agent doesn't know a required value, it's much cheaper to ask once than to hallucinate and fail three steps later. Clarification Mode turns a stuck mission into a 15-second question.
:::

:::warning icon=warning
**AgenticBrain only.** `ask_user` is only available in AgenticBrain mode. FastBrain is stateless — it can't pause mid-run because it doesn't have a mid-run.
:::

## Smart Input Behaviors {#input-popup-input}

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Enter</kbd> | Accept — submit command, fade out |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Shift + Enter</kbd> | New line — multi-line commands |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Esc</kbd> | Reject — cancel, fade out with no submit |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Ctrl + V</kbd> | Paste as plain text (rich formatting stripped) |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Tab</kbd> | Focus cycler |

### Paste sanitization

- Any rich text (from Word, browser, etc.) is **stripped to plain text** on paste
- Preserves **Unicode** (Devanagari, emoji)
- **Preserves line breaks** — multi-line pastes stay multi-line
- No HTML, no formatting, no images

:::success icon=check_circle
**Safe paste from anywhere.** Paste from Discord, Word, code snippet — it becomes clean text. No hidden formatting leaking into the agent prompt.
:::

## Auto-Resize & Layout {#input-popup-resize}

| Content | Height |
| --- | --- |
| Empty / 1 line | 30px (min) |
| 2 lines | 54px |
| 3 lines | 78px |
| 4 lines | 102px |
| 5 lines | 126px |
| 6 lines | 150px |
| 7 lines | 174px |
| 8+ lines | **180px max + scrollbar** |

<div class="storyboard">
          <div class="frame"><div class="frame-time">0ms</div><div class="frame-desc">1 line, 30px</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">340ms</div><div class="frame-desc">3 lines, 78px</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">680ms</div><div class="frame-desc">5 lines, 126px</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">1020ms</div><div class="frame-desc">8+ lines, 180px + scroll</div></div>
        </div>

:::info icon=info
**Bottom-anchored growth.** When you type a long command, the popup grows **upward** — bottom edge stays fixed, so your input line stays in your natural gaze. You don't have to look down to keep typing.
:::

## Architecture — Subprocess Stdout {#input-popup-arch}

The Input Popup runs as a **subprocess** per invocation and returns via stdout:

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Launch</span><span class="arch-flow-node accent">Parent Process</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">Subprocess</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Wait</span><span class="arch-flow-node">User types</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node green">Presses Enter</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Reply</span><span class="arch-flow-node purple">stdout</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node accent">Parent decodes</span></div>
        </div>

```text title="terminal"
JARVIS_CMD_B64::<base64-encoded-utf8-command>
```

Example: user types `Open VS Code and find the test file` → popup outputs `JARVIS_CMD_B64::T3BlbiBWUyBDb2RlIGFuZCBmaW5kIHRoZSB0ZXN0IGZpbGU=` → parent decodes back to the original command.

### Why stdout, not file/IPC?

- **Modal subprocess** — popup's lifetime is exactly one command
- **No persistent state** — no file cleanup needed
- **Base64 wrapping** — handles any Unicode/emoji/newline safely
- **Exit code:** `0` on accept, `1` on reject or error
- **Stderr:** captured for debugging (traceback on crash)

:::success icon=check_circle
**Base64 encoding.** Commands with emoji 😀, Devanagari, Arabic, newlines, or even null bytes all survive the IPC intact. No encoding headaches, no character corruption.
:::

## Positioning & Animations {#input-popup-anim}

### Position

- Horizontally centered on primary screen
- **160px above taskbar** (higher than STT Popup)
- Width: fixed **720px** — doesn't reflow on text
- Vertical position: **bottom-anchored** — bottom edge fixed, grows up

### Animation choreography

| Phase | Duration | Easing | Effect |
| --- | --- | --- | --- |
| Entry fade | 280ms | OutCubic | 0 → 1 opacity |
| Entry slide | 360ms | OutQuint | +28px → target Y |
| Pulse up | 1200ms | InOutSine | Border 100 → 190 alpha |
| Pulse down | 1200ms | InOutSine | Border 190 → 100 alpha |
| Indicator fade | 400ms | InOutSine | 0 → 95% |
| Resize | 340ms | OutQuart | Height grows |
| Exit fade | 260ms | InCubic | 1 → 0 opacity |
| Exit slide | 300ms | InQuart | Y → Y + 24px |

<div class="storyboard">
          <div class="frame"><div class="frame-time">0ms</div><div class="frame-desc">Fade in start</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">180ms</div><div class="frame-desc">Slide mid</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">360ms</div><div class="frame-desc">Entry complete</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">Long</div><div class="frame-desc">Pulse loop (2400ms)</div></div>
        </div>

:::info icon=info
**360ms entry.** Fast enough to feel instant, slow enough to feel premium. macOS Spotlight opens in ~150ms but feels less ceremonial. JARVIS's popup is deliberately slightly slower — a tool you invoke deliberately.
:::

## Performance & Premium Details {#input-popup-perf}

| Technique | Impact |
| --- | --- |
| Single `QDialog` instance per invocation | Zero memory leak across runs |
| `pulseIntensity` pyqtProperty | Smooth 2s loop, no QTimer jitter |
| `indicatorOpacity` pyqtProperty | Independent animation from container |
| Parallel animation group for resize | Window + text input resize in sync |
| QSS for text input (not per-paint) | Native performance |
| Base64 stdout (no sockets) | Zero IPC infrastructure |
| Font substitution chain | Segoe UI → Nirmala UI → Mangal (Hinglish safe) |

## Troubleshooting {#input-popup-trouble}

<details class="faq"><summary>Ctrl+Shift+J doesn't open the popup{{icon:add}}</summary><div class="faq-body">Global hotkey registration failed — usually because another app grabbed it. Check Task Manager → Startup → is JARVIS disabled? Or check if another app (VS Code, Discord) uses the same hotkey.</div></details>

<details class="faq"><summary>Popup opens but I can't type{{icon:add}}</summary><div class="faq-body">Focus delay (150ms) may not have fired. Click into the input area once. If persistent, verify no other modal window is stealing focus.</div></details>

<details class="faq"><summary>Enter submits but nothing happens{{icon:add}}</summary><div class="faq-body">Parent process isn't reading stdout. Check that the launcher is waiting on <code>input_popup.communicate()</code> or similar. If the agent crashed, the command is lost — no persistence layer exists.</div></details>

<details class="faq"><summary>Multi-line commands get cut off{{icon:add}}</summary><div class="faq-body">Text input maxes at 180px. For very long inputs, write to a file and reference it: <code>Read file C:\commands\my_task.txt</code>. Or increase <code>MAX_TEXT_HEIGHT</code> in source.</div></details>

<details class="faq"><summary>Popup stays open forever{{icon:add}}</summary><div class="faq-body"><code>isClosing</code> flag stuck. Report as bug — should never happen. If urgent, press Esc to force reject, or kill the process via Task Manager.</div></details>
