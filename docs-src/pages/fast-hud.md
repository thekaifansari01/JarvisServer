---
title: "Fast HUD & Action Overlay"
description: "JARVIS OS Agent v3.0 FastBrain UI: dual-mode FastHudPill (48px spring status pill morphing into an interactive reply card) and 60fps dirty-region ScreenActionOverlay with window-tracking aura, Bezier cursor comets, obsidian keycap HUD, and safety-brake reticles."
updated: "2027-01-02"
published: "2027-01-02"
proficiency: "Intermediate"
---
# Fast HUD &amp; Action Overlay {#fast-hud}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>New in v3.0</span>
    <span class="ui-hero-badge">{{icon:bolt}}FastBrain UI</span>
    <span class="ui-hero-badge">{{icon:speed}}60fps Spring Physics</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
  </div>
  <div class="ui-hero-title">Fast HUD &amp; Action Overlay</div>
  <p>FastBrain has its own lightweight visual layer hosted inside <a href="/documentation/agent-panel">Agent Panel</a> — pairing <code>FastHudPill</code> (a <code>48px</code> spring status pill that morphs into an interactive reply card) with <code>ScreenActionOverlay</code> (a full-screen 60fps click-through canvas for window-tracking auras, Bezier cursor comets, obsidian keycap HUDs, and <code>[SAFETY_BRAKE]</code> reticles). Quick actions stay ultra-fast without spawning full panels.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Dual-Mode FastHudPill</h4><p>Starts as a click-through <code>48px</code> status whisper pill and expands smoothly into a <code>320–504px</code> interactive reply card with Copy &amp; Close controls.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:mouse}}</div><h4>Bezier Cursor Comets</h4><p>Shows smooth quadratic Bezier glide trails, corner-bracket locks, impact ripples, and rotating sparks for every GUI click, type, drag, and scroll.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:keyboard}}</div><h4>Obsidian Keycap HUD</h4><p>Displays 3D-depressing dark keycaps (<code>Ctrl</code> + <code>Shift</code> + <code>P</code>, arrows, media keys) at the bottom edge during keyboard automation.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:shield}}</div><h4>Safety-Brake Reticles</h4><p>Highlights high-stakes targets (Delete, Uninstall, Pay, Send) with pulsing warning brackets and a floating micro-prompt before execution.</p></div>
</div>

:::info icon=info
**FastBrain vs. AgenticBrain surfaces.** Quick FastBrain replies and GUI tool runs stay inside `FastHudPill` + `ScreenActionOverlay` so they never interrupt your workspace. Whenever a task escalates to AgenticBrain, `FastHudPill` hides immediately and hands over to [Agent Panel](/documentation/agent-panel) and [Typing Popup](/documentation/typing-popup). See [UI Comparison](/documentation/ui-comparison) for the full matrix.
:::

<figure class="screenshot-frame">
  <img src="/screenshots/ui/fast-hud-hero.png" alt="FastHudPill docked at top center paired with ScreenActionOverlay window aura and Bezier cursor click comet over a desktop app" loading="lazy">
  <figcaption><span class="badge">Live</span>FastHudPill + ScreenActionOverlay working together during a Fast GUI action</figcaption>
</figure>

## FastHudPill — Status Pill States {#fast-hud-pill-states}

`core/ui/AgentPanel/widgets/FastHudPill.py` unfurls from a `50px` orb into a `172–480px × 48px` click-through Liquid Obsidian pill (`WS_EX_TRANSPARENT` + `WDA_EXCLUDEFROMCAPTURE`) anchored `14px` from the top center. Its 4-point optical spark morphs pinch, rotation, orbiting arcs, and impact recoil (`trigger_action_pulse`) per state:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-thinking.png" alt="FastHudPill in thinking state with purple orbiting spark and kinetic top beam" loading="lazy"><figcaption><span class="badge">Thinking</span>Purple orbiting spark + top beam</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-gui.png" alt="FastHudPill in GUI state with amber crosshair reticle, ESC keycap, and step progress bar" loading="lazy"><figcaption><span class="badge">Fast GUI</span>Amber reticle, ESC badge &amp; progress</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-done.png" alt="FastHudPill in done state with animated green checkmark and ripple ring" loading="lazy"><figcaption><span class="badge">Done</span>Animated check + 1.15s auto-hide</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-warning.png" alt="FastHudPill in warning state with pulsing orange-red diamond icon" loading="lazy"><figcaption><span class="badge">Warning</span>Pulsing diamond + brake SFX</figcaption></figure>
</div>

| State | Optical Spark Geometry | Primary Accent | Auto-Hide &amp; SFX |
| --- | --- | --- | --- |
| `thinking` | Dual orbiting arcs (`pinch 0.26`) + top beam | `#BF5AF2` violet | Stays open · `engage` SFX |
| `gui` / `reflex` | `45°` spark + 4 crosshair ticks with click recoil (`pinch 0.13`) | `#F5A623` amber | Stays open · recoil on every tap |
| `search` | High-speed radar arc sweep (`pinch 0.21`) | `#00E5FF` cyan | Stays open · `engage` SFX |
| `workspace` | Orbiting dual arcs (`pinch 0.22`) | `#38BDF8` sky | Stays open · `engage` SFX |
| `escalate` | Counter-rotating dual arcs + spinning spark (`pinch 0.18`) | `#818CF8` indigo | Hands off to Agent Panel |
| `done` | Animated checkmark draw-in + ripple ring + glass light sweep | `#30D158` green | `1.15s` auto-hide · `resolve` SFX |
| `warning` / `aborted` | Pulsing exclamation diamond (`pinch 0.16`) | `#FF5A36` coral | `4.20s` / `1.10s` · `brake` SFX |
| `error` | Animated `×` circle (`pinch 0.16`) | `#FF453A` red | `1.75s` auto-hide · `brake` SFX |

### Human-Readable Whisper Copy {#fast-hud-copy}

Raw tool strings are rewritten on the fly by `_format_jarvis_copy()` with a vertical slide crossfade (`_text_blend`) and optional `ESC` keycap + multi-step progress bar:

- `click_by_id #4 'Save'` → **Selecting Save** (or **Opening** / **Inspecting** for double/right clicks)
- `hotkey ctrl+shift+p` → **Shortcut · CTRL+SHIFT+P**
- `type (...)` → **Entering text** · `focus Chrome` → **Switching to Chrome**
- `scroll_down` / `scroll_up` → **Scrolling down** / **Scrolling up**

## FastHudPill — Interactive Reply Card {#fast-hud-reply}

When FastBrain returns a direct answer (`event: "reply"`), `FastHudPill` clears `WS_EX_TRANSPARENT` to become clickable and spring-expands (`stiffness 290`, `damping 26`) into a `320–504px × 104–336px` glass card (`20px` radius):

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-reply-streaming.png" alt="FastHudPill expanded into a live streaming reply card with Live pulse pill and block cursor" loading="lazy"><figcaption><span class="badge">Streaming</span>Live badge + streaming <code>▍</code> cursor</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-reply-card.png" alt="Completed FastHudPill reply card showing mood pill, Copy and Close buttons, and bottom auto-hide progress bar" loading="lazy"><figcaption><span class="badge">Completed</span>Mood pill, Copy/Close &amp; countdown bar</figcaption></figure>
</div>

### Anatomy of the Reply Card {#fast-hud-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/fast-hud-anatomy.png" alt="FastHudPill reply card anatomy with numbered pins across spark, mood pill, controls, body, and timer bar" loading="lazy">
  <span class="pin" style="top: 18%; left: 10%;">1</span>
  <span class="pin" style="top: 18%; left: 32%;">2</span>
  <span class="pin" style="top: 18%; left: 82%;">3</span>
  <span class="pin" style="top: 56%; left: 50%;">4</span>
  <span class="pin" style="top: 86%; left: 50%;">5</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Optical Spark Emblem</li>
  <li><span class="num">2</span>Brand &amp; Mood / Live Pill</li>
  <li><span class="num">3</span>Copy &amp; Close Controls</li>
  <li><span class="num">4</span>Clean Prose Body</li>
  <li><span class="num">5</span>Hover-Pause Countdown Bar</li>
</ul>

- **Auto-hide scaling:** Completed replies stay visible for `5.5s` to `14.0s` (`3.6 + words × 0.17` seconds) with a centered shrinking gradient bar at the bottom edge. Hovering over the card pauses the timer until your cursor leaves.
- **One-click Copy &amp; Close:** Clicking **Copy** places cleaned text (leading `[emotion]` tags stripped) on the clipboard and flips the pill to emerald **Copied** for `1.45s`.

## ScreenActionOverlay — 60fps GUI Visuals {#fast-hud-overlay}

`core/ui/AgentPanel/widgets/ScreenActionOverlay.py` (`JarvisFastOverlay`) spans the primary display as a transparent, click-through, capture-excluded overlay (`WDA_EXCLUDEFROMCAPTURE`) that visualizes every automated mouse, keyboard, and vision step in real time:

<figure class="screenshot-frame">
  <img src="/screenshots/ui/fast-hud-overlay-actions.png" alt="ScreenActionOverlay showing window-tracking corner brackets, Bezier cursor click comet with impact ripple, type field shimmer, and bottom obsidian keycap HUD" loading="lazy">
  <figcaption><span class="badge">GUI Actions</span>Window aura + Bezier click comet + type caret shimmer + obsidian keycap HUD</figcaption>
</figure>

### Dual-Brain Sync, Cursor Glide &amp; Abort Guard {#fast-hud-overlay-guard}

`tools/SystemTools/GuiTools.py` drives `ScreenActionOverlay` across **both** brains with isolated aura ownership so one brain never clears the other's frame:

- **Dual-brain accents:** FastBrain (`owner="fast"`) renders in amber (`#F5A623`, `"Quick Scan"`), while AgenticBrain's `gui_controller` (`owner="agentic"`) renders in slate-silver (`#E2E8F0`, `"Scanning Window"` / `"Zoom Scan"`).
- **Synced Bezier cursor glide:** `_glide_cursor_smooth()` moves the real Windows cursor (`SetCursorPos`) along the exact same `OutQuart` quadratic Bezier arc (`30–160ms`) as the overlay's 10-segment comet trail so cursor and trail stay locked together.
- **Automatic click-dodge:** Click-through overlays (`FastHudPill`, `ScreenActionOverlay`, `ScreenCanvasOverlay`) never block clicks; if an interactive surface (`AgentPanel` or `TypingPopup`) overlaps a target coordinate, `_dodge_overlays_for_points()` temporarily shifts or hides it for the click and restores it immediately.
- **Instant user abort guard:** While GUI automation runs, a `35ms` guard watches for **`Esc`** or manual mouse movement (**`>65px`** outside automated glides), plus PyAutoGUI's screen-corner FailSafe — halting the sequence immediately on user takeover.
- **Destructive Safety Brake:** Clicking targets matching high-stakes labels (`Delete`, `Uninstall`, `Format`, `Pay`, `Buy`, `Checkout`, `Send`, `Publish`, `Sign out`, `Log out`, `Factory reset`) triggers a `3.2s` warning reticle and blocks execution until confirmed via `ask_user` (`confirmed_risky=true`).

### Supported Visual Effects (`GUI_OVERLAY`) {#fast-hud-overlay-fx}

| Event / `kind` | Visual Rendering | Default Duration &amp; SFX |
| --- | --- | --- |
| `aura` (window or screen) | Window-tracking rounded glow + `16px` corner brackets + top gliding sheen (or `24px` screen-corner brackets + bottom sheen for fullscreen) | Active until `active: false` (owner-isolated) |
| `click`, `double_click`, `right_click`, `hover` | Pre-impact `bbox` corner brackets + 10-segment quadratic Bezier comet trail (`glide_ms`) → bloom, expanding ripples (dual ring for double-click, twin arcs for right-click), and rotating 4-point spark | `420–480ms` (+ glide) · `tap` SFX |
| `type` | Comet trail → rounded box with horizontal shimmer sweep + pulsing vertical caret bar | `660ms` (+ glide) · `tap` SFX |
| `hotkey`, `press_key` | Bottom-center obsidian Keycap HUD (`h - 108px`) with 3D key-press dip animation (`Ctrl`, `Shift`, `Win`, `←→↑↓`, etc.) | `560–620ms` · `tap` SFX |
| `scroll`, `scroll_up`, `scroll_down` | Three staggered directional chevrons flowing up or down through a radial halo | `440ms` |
| `drag` | Curved Bezier glowing tether from `from_x/y` to `end_x/y`, traveling orb, and drop ripple ring | `520ms` |
| `scan` | Corner-bracketed optical scan curtain sweeping top-to-bottom with glowing white-accent laser line | `540ms` |
| `safety_brake` | Pulsing orange-red target brackets + floating obsidian micro-prompt pill with warning diamond | `2900ms` · `brake` SFX |
| `error` | Expanding coral-red ring with crisp white `×` cross | `460ms` · `brake` SFX |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-overlay-scan.png" alt="Optical scan curtain sweeping down a window alongside curved Bezier drag tether and scroll chevrons" loading="lazy"><figcaption><span class="badge">Scan &amp; Motion</span>Optical scan curtain, drag tether &amp; scroll chevrons</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-overlay-safety.png" alt="Safety-brake pulsing warning reticle around a destructive button with floating Confirm action micro-prompt" loading="lazy"><figcaption><span class="badge">Safety Brake</span>Warning reticle + floating micro-prompt pill</figcaption></figure>
</div>

## Architecture — ZMQ Bridge {#fast-hud-arch}

Both `FastHudPill` and `ScreenActionOverlay` live inside the [Agent Panel](/documentation/agent-panel) PyQt5 host process and share its `16ms` coalesced ZeroMQ subscriber on TCP `:5555` (see [Architecture](/documentation/architecture)):

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Fast HUD</span>
    <span class="arch-flow-node accent">Agent PUB :5555</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Topic: FAST_UPDATE</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">FastHudPill</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Action FX</span>
    <span class="arch-flow-node purple">Agent PUB :5555</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Topic: GUI_OVERLAY</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node accent">ScreenActionOverlay (+ Pill recoil)</span>
  </div>
</div>

```json title="FAST_UPDATE reply payload"
{
  "event": "reply",
  "text": "[cheerful] Opened VS Code and pulled the latest branch.",
  "streaming": false,
  "auto_hide_ms": 6500
}

```

```json title="GUI_OVERLAY click effect payload"
{
  "event": "effect",
  "kind": "click",
  "x": 640,
  "y": 320,
  "from_x": 380,
  "from_y": 460,
  "bbox": [560, 298, 720, 342],
  "glide_ms": 180,
  "screen_size": [1920, 1080]
}

```

## Performance & Rendering Details {#fast-hud-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Dirty-region overlay repaints** | `ScreenActionOverlay._compute_dirty_region()` unions only active effect rects and aura borders instead of repainting the entire screen | Low CPU overhead on 1080p/4K displays |
| **Adaptive timer cadence** | Runs `16ms` (60fps) during active effects/transitions, steps down to `24ms` for steady aura, and stops completely when hidden | Zero idle CPU when FastBrain is quiet |
| **Dynamic click-through switching** | `FastHudPill` enables `WS_EX_TRANSPARENT` in pill mode and clears it only while an interactive reply card is open | Never blocks desktop clicks during tool runs |
| **Owner-isolated aura state** | Tracks `owner` (`"fast"` vs `"agentic"`) on `set_aura()` and `hide_overlay()` | Prevents stale hide events from clearing another brain's aura |
| **Capped concurrent effects** | Caps active `ScreenActionOverlay` effects at `8` and replaces duplicate `scan`, `scroll`, and `hotkey` items cleanly | Prevents visual clutter during fast action chains |
| **Shared host process** | Instantiated inside `AgentPanel.py` alongside [Screen Canvas](https://www.google.com/search?q=/documentation/screen-canvas) and [Typing Popup](https://www.google.com/search?q=/documentation/typing-popup) | Instant handoffs with zero subprocess spawn delay |

## Troubleshooting {#fast-hud-trouble}
---