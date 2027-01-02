---
title: "Input Popup"
description: "JARVIS OS Agent v3.0 Input Popup: warm persistent --daemon command surface with <30ms Ctrl+Shift+J launch, GUI snapshot prewarm, dual-mode ask_user clarification banner, Fast Chain / live feedback routing, and JSON + Base64 IPC."
updated: "2027-01-02"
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
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:help}}</div><h4>Clarification Mode</h4><p><code>ask_user</code> opens a cyan question banner with a pulsing radar dot, hides STT listening, and validates non-empty replies.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:desktop_windows}}</div><h4>GUI Snapshot Prewarm</h4><p>Captures <code>prev_hwnd</code> and triggers <code>prewarm_fast_snapshot</code> right as you hit <code>Ctrl+Shift+J</code> so Fast GUI acts immediately.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Smart Busy Routing</h4><p>Queues commands into Fast Chain (up to 8 steps) when FastBrain is running, or injects live mid-run feedback during AgenticBrain tasks.</p></div>
</div>

:::info icon=info
**Modal by design.** Unlike the click-through [STT Popup](/documentation/stt-popup), the Input Popup intentionally takes keyboard focus via Win32 `AttachThreadInput` + `AllowSetForegroundWindow` so you can type immediately. When submitted or cancelled, both `InputPopup.py` and `HotKeyManager.py` restore focus back to your previous window (`prev_hwnd`).
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-hero.png" alt="Input Popup in active typing state with rotating magenta-violet glass border, JARVIS icon, and glowing return-arrow indicator" loading="lazy"><figcaption><span class="badge">Live</span>Input Popup — active typing state with rotating dual-color border and submit pill</figcaption></figure>

## The States {#input-popup-states}

`GlassContainer` smoothly interpolates dual-color rotating border gradients and ambient radial glows across command, typing, clarification, and validation states:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-idle.png" alt="Idle state with rotating violet-indigo border and What do you need placeholder" loading="lazy"><figcaption><span class="badge">Idle</span>Violet-indigo border, placeholder</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-typing.png" alt="Typing state with pulsing magenta-pink border and visible enter pill" loading="lazy"><figcaption><span class="badge">Typing</span>Pulsing magenta glow + enter pill</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-clarification.png" alt="Clarification mode with cyan ask_user banner, radar dot, and ESC Skip keycap" loading="lazy"><figcaption><span class="badge">Clarification</span>Cyan <code>ask_user</code> banner + radar dot</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-multiline.png" alt="Multi-line input auto-expanded upward to five lines" loading="lazy"><figcaption><span class="badge">Multi-line</span>Upward auto-expansion (5 lines)</figcaption></figure>
</div>

| Trigger | State | Border &amp; Motion | Indicator | Dual Accent Palette |
| --- | --- | --- | --- | --- |
| Empty (Command) | Idle | Rotating gradient (`32ms` tick) | Hidden (`0.0`) | `#B456EB` → `#6366F1` |
| `1+` chars (Command) | Typing | `1200ms` pulsing bloom + thicker stroke | Visible (`0.98`) | `#D86EFF` → `#F472B6` |
| `ask_user` (Empty) | Clarification Idle | Tinted cyan header banner + `RadarDot` | Hidden (`0.0`) | `#38BDF8` → `#6366F1` |
| `ask_user` (`1+` chars) | Clarification Typing | Pulsing sky-violet glow + header hairline | Visible (`0.98`) | `#60DAFF` → `#8B5CF6` |
| Empty Enter in `ask_user` | Validation Shake | `240ms` horizontal shake (`±7px`) + coral-red flash | Hidden | `#FF4E62` → `#FF7850` |

## Anatomy of the Popup {#input-popup-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/input-popup-anatomy.png" alt="Input Popup anatomy with numbered pins across JARVIS icon, input field, enter pill, glass container, and rotating border" loading="lazy">
  <span class="pin" style="top: 48%; left: 10%;">1</span>
  <span class="pin" style="top: 48%; left: 48%;">2</span>
  <span class="pin" style="top: 48%; left: 89%;">3</span>
  <span class="pin" style="top: 24%; left: 50%;">4</span>
  <span class="pin" style="top: 76%; left: 50%;">5</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>JARVIS Icon (26px HiDPI)</li>
  <li><span class="num">2</span>SmartInput Field</li>
  <li><span class="num">3</span>Enter Indicator Pill</li>
  <li><span class="num">4</span>Glass Container (26px Radius)</li>
  <li><span class="num">5</span>Rotating Border Glow</li>
</ul>

## The Enter Indicator {#input-popup-indicator}

`EnterIndicator` is a `28×28` rounded-square pill (`8.5px` radius) painted with a return-arrow (`↵`) glyph and a subtle diagonal accent gradient. It stays hidden when the input is empty, fades in over `260ms` (`OutCubic`) as soon as you type at least one non-whitespace character, intensifies by `1.25×` on hover, and submits the prompt when clicked — matching both Command and Clarification accent palettes.

<figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-indicator.png" alt="Enter indicator close-up comparing Command default, hover glow, and Clarification cyan pill variants" loading="lazy"><figcaption><span class="badge">Indicator</span><code>EnterIndicator</code> — Command default, hover boost, and Clarification cyan states</figcaption></figure>

## Clarification Mode — the `ask_user` channel {#input-popup-clarification}

When AgenticBrain hits a missing required parameter (a recipient, file path, or `[SAFETY_BRAKE]` confirmation), it calls `ask_user` instead of guessing. `HotKeyManager.py` closes any active STT follow-up window, opens the warm popup with `QuestionBanner` (pulsing `RadarDot`, `JARVIS • AWAITING INPUT` header, clickable `ESC Skip` keycap, and a read-only `22–135px` scrollable question view), pauses the agent loop timeout clock, and restores focus to your previous app after you respond.

| Behavior | Command Mode | Clarification Mode (`ask_user`) |
| --- | --- | --- |
| **Trigger** | `Ctrl+Shift+J` | AgenticBrain calls `ask_user` |
| **Question Banner** | Hidden | Cyan `QuestionBanner` with `RadarDot`, `ESC Skip` keycap, and scrollable question (`22–135px`) |
| **Default Placeholder** | `"What do you need?"` | `"Type your response..."` (or custom `placeholder`) |
| **Empty `Enter` Press** | Dismisses cleanly with no command | Blocked — triggers `240ms` shake + red `error_flash` |
| **Timeout** | `1800s` popup timeout | `1800s` popup timeout (wait excluded from agent loop timeout) |
| **Background STT** | Follow-up window closed &amp; hidden | Follow-up window closed &amp; hidden |
| **On Submit (Idle)** | Dispatched to `main_command_processor` (`source="popup"`) | Returned directly as `ask_user` tool observation |
| **On Submit (Busy)** | Queued in Fast Chain (`≤8` steps) for FastBrain, or injected via `add_live_feedback` for AgenticBrain | Replaces any active command popup cleanly |

## Smart Input Behaviors {#input-popup-input}

| Key | Action |
| --- | --- |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Enter</kbd> | Submit text and close (shakes if empty in `ask_user` mode) |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Shift + Enter</kbd> | Insert newline (multi-line commands) |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Esc</kbd> | Cancel and dismiss without submitting (also triggered by clicking `ESC Skip`) |
| <kbd class="kbd-key" style="display: inline-block; padding: 2px 8px; font-size: 0.75rem;">Ctrl + V</kbd> | Plain-text paste (`insertFromMimeData` strips HTML/rich formatting while preserving Unicode &amp; newlines) |

## Auto-Resize &amp; Layout {#input-popup-resize}

The popup has a fixed `720px` width anchored `160px` above the bottom of the available screen geometry (`WINDOW_BOTTOM_OFFSET = 160`). As text wraps or newlines are added, `adjustHeight()` animates upward over `300ms` (`OutQuart`) from a `28px` minimum input height (`96px` total window height in command mode) up to `180px` max with a slim `5px` themed vertical scrollbar.

<div class="storyboard">
  <div class="frame"><div class="frame-time">Line 1</div><div class="frame-desc">28px min input height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 3</div><div class="frame-desc">~76px input height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 5</div><div class="frame-desc">~124px input height</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Line 8+</div><div class="frame-desc">180px max + scroll</div></div>
</div>

## Architecture — Warm Daemon + One-Shot Fallback {#input-popup-arch}

In v3.0, `_InputPopupDaemon` in `core/main/HotKeyManager.py` keeps `InputPopup.py --daemon` resident (`setQuitOnLastWindowClosed(False)`) using newline-delimited JSON over `stdin`/`stdout`, with an automatic one-shot subprocess fallback. See [UI Comparison](/documentation/ui-comparison) for how it coordinates with [Agent Panel](/documentation/agent-panel) and [STT Popup](/documentation/stt-popup):

<div class="arch-flow">
  <div class="arch-flow-row"><span class="arch-flow-label">Boot</span><span class="arch-flow-node accent">main.py</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">InputPopup.py --daemon</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node green">{"event":"ready"}</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Summon</span><span class="arch-flow-node purple">Ctrl+Shift+J / ask_user</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">stdin JSON ("show" + prev_hwnd)</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node accent">&lt;30ms appear</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Reply</span><span class="arch-flow-node green">Enter</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node">stdout JSON ("result" + command_b64)</span><span class="arch-flow-arrow">→</span><span class="arch-flow-node purple">Base64 UTF-8 decode</span></div>
</div>

```json title="Daemon stdin show command"
{
  "cmd": "show",
  "req_id": "a1b2c3d4e5f6",
  "question": "",
  "placeholder": "",
  "prev_hwnd": 131482
}

```

```text title="One-shot fallback stdout marker"
JARVIS_CMD_B64:::<base64-encoded-utf8-command>

```

If the daemon crashes or fails to respond, `_spawn_and_capture_oneshot` spawns a fresh popup automatically (passing `JARVIS_ASK_QUESTION`, `JARVIS_ASK_PLACEHOLDER`, and `JARVIS_PREV_HWND` via environment variables) and decodes `JARVIS_CMD_B64:::` (or legacy `JARVIS_CMD:::`). On shutdown or timeout, `HotKeyManager.py` sends `{"cmd": "cancel"}` or `{"cmd": "quit"}` cleanly.

## Positioning & Animations {#input-popup-anim}

* Centered horizontally at `720px` fixed width, bottom-anchored `160px` above the taskbar
* Smooth entry (`220ms` `OutCubic` fade + `280ms` `+22px` `OutQuint` slide-up), rotating border glow (`32ms` timer), `1200ms` active pulse cycle, `300ms` `OutQuart` upward resize, and snappy exit (`70ms` fade + `80ms` slide-down)
* Loads bundled `Data/fonts/english.ttf` and `Data/fonts/devangri.ttf` with `Nirmala UI` / `Segoe UI` / `Mangal` fallback substitution

## Performance & Premium Details {#input-popup-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Persistent `--daemon` process** | Keeps Qt & fonts initialized in memory across summons | Eliminates cold startup delay (`<30ms` hotkey appear) |
| **Automatic `prewarm_fast_snapshot`** | Captures foreground window UIA snapshot asynchronously on `Ctrl+Shift+J` | FastBrain GUI actions execute immediately after Enter |
| **Win32 focus handoff** | Uses `AllowSetForegroundWindow` + `AttachThreadInput` (`45ms` & `120ms` retry) | Reliable immediate typing focus and clean `prev_hwnd` restore |
| **Base64 UTF-8 transport** | Encodes all submitted text over `stdout` JSON | Zero corruption for emojis, Devanagari, and multi-line code |
| **One-shot fallback** | Spawns standalone `InputPopup.py` if daemon dies externally | Hotkey and `ask_user` remain resilient |