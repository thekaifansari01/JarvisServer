---
title: "UI Comparison"
description: "Side-by-side comparison of all seven JARVIS OS Agent v3.0 Liquid Obsidian overlays across three isolated processes: Agent Panel, FastHudPill, ScreenActionOverlay, Typing Popup, Screen Canvas, STT Popup, and warm Input Popup daemon."
updated: "2027-01-02"
published: "2026-11-01"
proficiency: "Intermediate"
---
# UI Comparison {#ui-comparison}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>7 Surfaces · v3.0</span>
    <span class="ui-hero-badge">{{icon:compare}}3 Isolated Processes</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Hygiene</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Smart Click-Through</span>
  </div>
  <div class="ui-hero-title">Liquid Obsidian Overlay Suite</div>
  <p>JARVIS v3.0 organizes its desktop interface into <strong>seven specialized Liquid Obsidian overlays</strong> running across just <strong>three fault-isolated PyQt5 processes</strong> — keeping Agentic reasoning, FastBrain whispers, GUI action trails, Screen Canvas visuals, voice capture, and keyboard commands fast, non-colliding, and clean.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:dashboard}}</div><h4>5-in-1 Resident Host</h4><p><code>AgentPanel.py</code> hosts Agent Panel, Typing Popup, FastHudPill, ScreenActionOverlay, and ScreenCanvasOverlay in one process for zero-flash handoffs.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:graphic_eq}}</div><h4>Isolated Voice &amp; Input</h4><p><code>SttPopup.py</code> (UDP <code>:5556</code>) and <code>InputPopup.py --daemon</code> (<code>stdin</code>/<code>stdout</code> JSON) stay completely decoupled from the core agent loop.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture-Safe Overlays</h4><p>Six of seven overlays apply Win32 <code>WDA_EXCLUDEFROMCAPTURE</code> so GUI vision and OCR always observe clean underlying desktop windows.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Automatic Coordination</h4><p>Surfaces hand off geometry smoothly, dodge GUI click targets, and hide competing popups automatically so nothing collides on screen.</p></div>
</div>

## Visual Overview {#ui-comparison-gallery}

All six primary overlay views share the same dark Liquid Obsidian glass language, bundled fonts (`english.ttf`, `devangri.ttf`, `code.ttf`), and 60fps tri-color motion system:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/agent-panel-hero.png" alt="Agent Panel displaying live AgenticBrain reasoning, morphing purple StatusOrb, and token counter" loading="lazy"><figcaption><span class="badge">Agentic</span><a href="/documentation/agent-panel">Agent Panel</a> — thoughts &amp; HITL</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/fast-hud-hero.png" alt="FastHudPill docked at top center paired with ScreenActionOverlay window aura and click comet" loading="lazy"><figcaption><span class="badge">Fast + GUI</span><a href="/documentation/fast-hud">Fast HUD &amp; Action Overlay</a></figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-hero.png" alt="Typing Popup rendering syntax-highlighted code card and embedded media preview" loading="lazy"><figcaption><span class="badge">Replies</span><a href="/documentation/typing-popup">Typing Popup</a> — rich Markdown</figcaption></figure>
</div>

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/screen-canvas-hero.png" alt="Screen Canvas floating an architecture diagram, live timer widget, checklist, and step callouts" loading="lazy"><figcaption><span class="badge">Studio</span><a href="/documentation/screen-canvas">Screen Canvas</a> — diagrams &amp; widgets</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hero.png" alt="STT Popup showing 5-band cyan optical wave, dual-tone live transcript, and queue badge" loading="lazy"><figcaption><span class="badge">Voice</span><a href="/documentation/stt-popup">STT Popup</a> — Nova-3 + FFT wave</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/input-popup-hero.png" alt="Input Popup displaying rotating dual-color glass border and submit arrow pill" loading="lazy"><figcaption><span class="badge">Keyboard</span><a href="/documentation/input-popup">Input Popup</a> — &lt;30ms warm daemon</figcaption></figure>
</div>

## Side-by-side {#ui-comparison-table}

| Surface | Role &amp; Brain | Host Process &amp; IPC | Position | Click-Through / Focus | Capture Excluded |
| --- | --- | --- | --- | --- | --- |
| **[Agent Panel](/documentation/agent-panel)** | AgenticBrain thought stream, 18-state morph orb, observation card &amp; HITL gates | `AgentPanel.py` · ZMQ (`:5555`–`:5557`) | Top center (draggable &amp; resizable `440–1280px`) | Interactive on drag/HITL; non-activating otherwise | Yes + click-dodge |
| **[Typing Popup](/documentation/typing-popup)** | AgenticBrain rich Markdown, Pygments code cards, media previews &amp; TTS word-sync | Resident in `AgentPanel.py` (`TYPING_UPDATE`) or standalone `Popup.py` file-IPC | Top center (`540`/`600`/`720px`, morphs from Agent Panel) | Interactive (drag, copy, speaker, modal); non-activating | Yes + click-dodge |
| **[FastHudPill](/documentation/fast-hud)** | FastBrain `48px` status whisper pill → `320–504px` reply card | Resident in `AgentPanel.py` (`FAST_UPDATE`) | Top center (`14px` top anchor) | Dynamic: click-through in pill mode, clickable in reply card | Yes |
| **[ScreenActionOverlay](/documentation/fast-hud#fast-hud-overlay)** | Dual-brain GUI feedback (window aura, Bezier comets, scan curtain, keycap HUD, safety brake) | Resident in `AgentPanel.py` (`GUI_OVERLAY`) | Primary screen full-frame | **Yes** (always click-through) | Yes |
| **[ScreenCanvasOverlay](/documentation/screen-canvas)** | Dual-brain diagrams, live widgets, code/diff cards, spotlights, PNG charts &amp; SVG 1.2 Tiny | Resident in `AgentPanel.py` (`SCREEN_CANVAS` `:5555` + `:5558` sync; standalone `:5560`) | Anchor, `norm` (`0–1000`), or `bind_hwnd` tracked | **Yes** (DWM composited, click-through) | Yes (`verify` toggle) |
| **[STT Popup](/documentation/stt-popup)** | 5-band FFT optical wave, dual-tone Hinglish transcript, 6.5s follow-up dock &amp; queue badge | `SttPopup.py` · UDP (`:5556`) | Bottom center (`12px` above taskbar) | **Yes** (always click-through) | Yes |
| **[Input Popup](/documentation/input-popup)** | Keyboard commands (`Ctrl+Shift+J`) &amp; `ask_user` clarification banner | `InputPopup.py --daemon` (`stdin`/`stdout` JSON + one-shot fallback) | Bottom center (`160px` above taskbar, `720px` wide) | **No** (modal; captures &amp; restores `prev_hwnd`) | No (modal) |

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

### The 3-Process Architecture {#ui-comparison-processes}

| Process | Hosted Surfaces | Transport | Log File (`jarvis logs`) |
| --- | --- | --- | --- |
| `AgentPanel.py` | Agent Panel, Typing Popup, FastHudPill, ScreenActionOverlay, ScreenCanvasOverlay | Local ZMQ TCP `:5555`–`:5558` | `Data/logs/agent_panel.log` (`--source panel`) |
| `SttPopup.py` | STT Popup | Fire-and-forget UDP `:5556` | `Data/logs/stt_popup.log` (`--source stt`) |
| `InputPopup.py --daemon` | Input Popup (Command + `ask_user`) | `stdin`/`stdout` JSON + Base64 (one-shot fallback) | Captured in main stderr / `jarvis logs --grep "InputPopup"` |

:::success icon=check_circle
**Fault isolation.** Crashing the STT Popup or Input Popup never stops the Agent Panel or core loop. If the warm Input Popup daemon exits, `HotKeyManager.py` falls back automatically to a one-shot subprocess launch; background UI processes are supervised by `ServiceWatchdog` and write isolated crash traces to `Data/logs/faulthandler.log` (inspect via [CLI Commands](/documentation/cli)).
:::

Alongside the seven desktop overlays, JARVIS also provides the **24-bit TrueColor Terminal UI** (with `--verbose` / `--debug` modes) and the browser-based **Unified Portal** at `http://127.0.0.1:8000` for Knowledge Indexer, Mobile Bridge, and Live Logs. See [Architecture](/documentation/architecture) for the complete system diagram.

## Coordination &amp; Collision Rules {#ui-comparison-rules}

Because multiple overlays can become active during a single command, JARVIS enforces strict handoff and non-collision rules:

- **Agent Panel ↔ Typing Popup handoff:** When an AgenticBrain answer begins streaming to `TypingPopup`, `AgentPanel` passes its live `QRect` (`handoff_rect`) and slides out in `140ms` so the response card morphs into place with zero flicker.
- **FastHudPill priority:** Whenever `AgentPanel` or `TypingPopup` surfaces for an Agentic task, `FastHudPill` hides immediately; if an HITL confirmation card arrives, `AgentPanel` pauses all other top-center surfaces until you approve or cancel.
- **Voice vs. Keyboard exclusivity:** Opening [Input Popup](/documentation/input-popup) (`Ctrl+Shift+J` or `ask_user`) closes any active STT follow-up window and hides [STT Popup](/documentation/stt-popup) so voice and text inputs never race.
- **GUI click-dodge &amp; owner isolation:** Click-through overlays (`FastHudPill`, `ScreenActionOverlay`, `ScreenCanvasOverlay`) never intercept mouse clicks, while `GuiTools.py` temporarily shifts `AgentPanel` or `TypingPopup` out of the way (`_dodge_overlays_for_points`) if a target coordinate lies underneath them. `ScreenActionOverlay` also tags auras by owner (`"fast"` vs. `"agentic"`) so one brain never clears the other's frame.

## Which input should you use? {#ui-comparison-choose}

| Scenario | Best Option |
| --- | --- |
| Hands-free everyday command | Wake word (*"Jarvis"*) or 6.5s follow-up dock ([Voice Setup](/documentation/voice)) |
| Quiet room or skip wake word | `Ctrl+Shift+Space` (instant voice hotkey) |
| Multi-line command, code snippet, or no-mic PC | `Ctrl+Shift+J` (warm `<30ms` [Input Popup](/documentation/input-popup)) |
| Rapid follow-up while FastBrain is still running | Speak or submit — enters FIFO **Fast Chain** (up to 8 steps) |
| Mid-run correction while AgenticBrain is executing | Speak, `Ctrl+Shift+J`, or Telegram — injects **live feedback** |
| Missing required info or `[SAFETY_BRAKE]` prompt | `ask_user` Clarification Mode inside Input Popup |
| Away from your desk | [Telegram Bot](/documentation/telegram) (including `/silent` mode) |

### Quick Keyboard Shortcuts Across All Overlays {#ui-comparison-keys}

| Shortcut | Active Surface | Action |
| --- | --- | --- |
| `Ctrl+Shift+J` | Global | Summon warm Input Popup (`<30ms`) &amp; prewarm foreground GUI snapshot |
| `Ctrl+Shift+Space` | Global | Instant manual voice capture via STT Popup (skips wake word) |
| `Ctrl+Shift+X` | Screen Canvas | Fade out all active Screen Canvas drawings &amp; widgets |
| `Esc` × 2 | Screen Canvas | Dismiss active spotlight cutouts while keeping other canvas items |
| `Ctrl+Enter` / `Esc` | Agent Panel (HITL) | Approve &amp; send or cancel queued outgoing message |
| `Esc` | GUI Automation / Popups | Abort active GUI automation (`35ms` guard), close image lightbox, or dismiss Typing / Input Popup |