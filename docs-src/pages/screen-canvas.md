---
title: "Screen Canvas"
description: "JARVIS OS Agent v3.0 Screen Canvas: native DWM-composited PyQt5 click-through desktop overlay with critically-damped spring physics, auto-layout diagrams, live widgets, diff cards, window-bound tutorials, transparent PNG charts, and HiDPI SVG 1.2 Tiny rendering."
updated: "2027-01-02"
published: "2027-01-01"
proficiency: "Intermediate"
---
# Screen Canvas {#screen-canvas}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>New in v3.0</span>
    <span class="ui-hero-badge">{{icon:palette}}Spring Physics</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
    <span class="ui-hero-badge">{{icon:desktop_windows}}Multi-Monitor</span>
  </div>
  <div class="ui-hero-title">Screen Canvas Studio</div>
  <p>Screen Canvas (<code>JarvisScreenCanvas</code>) is a native Win32 DWM-composited, click-through PyQt5 desktop overlay hosted inside <a href="/documentation/agent-panel">Agent Panel</a>. Powered by critically-damped spring physics, live window binding, auto-layout diagrams, ticking widgets, code/diff cards, transparent PNG charts, and HiDPI SVG 1.2 Tiny rendering, it floats above your active workspace at up to 144Hz without ever stealing focus or blocking clicks.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:account_tree}}</div><h4>Auto-Layout Diagrams</h4><p>Pass nodes, edges, and dashed groups — Screen Canvas computes topological layers, skip-layer arches, and bi-directional edge offsets automatically.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:timer}}</div><h4>Live State Widgets</h4><p>Pomodoro timers, stopwatches, checklists, animated progress bars, spring-rolling scoreboards, and sparkline metrics update in-place with zero flash.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:desktop_windows}}</div><h4>Live Window Binding</h4><p>Tutorial callouts lock onto target windows (<code>bind_hwnd</code>), track window drag offsets every <code>45ms</code>, and auto-hide whenever you Alt-Tab away.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Hygiene</h4><p>Excluded from screen capture via <code>WDA_EXCLUDEFROMCAPTURE</code> by default; one-step <code>verify</code> inspects your visual and restores exclusion immediately.</p></div>
</div>

:::info icon=info
**Instant clear &amp; spotlight escape.** Press **`Ctrl+Shift+X`** anytime to fade out the entire canvas, or double-tap **`Esc`×2** (within `450ms`) to dismiss active spotlights while keeping other overlays intact. With `FAST_LOCAL_REFLEX_ENABLED=true`, saying *"screen canvas saaf karo"* also clears locally with zero LLM latency.
:::

<figure class="screenshot-frame">
  <img src="/screenshots/ui/screen-canvas-hero.png" alt="Screen Canvas floating an architecture diagram, live Pomodoro timer widget, and step callouts over a dark desktop workspace" loading="lazy">
  <figcaption><span class="badge">Live</span>Screen Canvas Studio — auto-layout diagram, live timer widget, and floating callouts</figcaption>
</figure>

## Dual-Brain Split {#canvas-dual-brain}

Screen Canvas separates quick lightweight drawings from full stateful studio compositions across both brains (`tools/SystemTools/ScreenCanvasTool.py` and `core/ui/AgentPanel/widgets/ScreenCanvasOverlay.py`). See [Tools](/documentation/tools) for full parameter schemas:

| Capability | FastBrain (`screen_draw`) | AgenticBrain (`screen_canvas`) |
| --- | --- | --- |
| **Supported actions** | `draw`, `clear` | `draw`, `update`, `remove`, `clear`, `list`, `visibility`, `verify`, `resync` |
| **Default group** | `fast_draw` (replaces prior fast items unless `keep_existing=true`) | Custom semantic `group` (defaults to `default`) |
| **Lifetime** | Auto-TTL applied by default | Sticky until cleared/removed, or explicit `ttl_seconds` |
| **Best for** | Quick timers, simple highlights, transient notes | Architecture diagrams, step-by-step UI tutorials, dashboards, diff cards, Python PNG charts, SVG graphics |

## Visual Primitives {#canvas-primitives}

Screen Canvas supports 15 distinct primitive types inside a single unified scene (up to `80` concurrent items with `z_index` layering and FIFO eviction):

| Primitive (`type`) | What It Renders | Key Fields |
| --- | --- | --- |
| `diagram` | Flowcharts, system architectures, pipelines, and state machines (topological auto-layout or explicit `col`/`row`, `direction`: `lr`/`tb`) | `nodes` (`id`, `label`, `sublabel`, `shape`: `rect`/`pill`/`diamond`, `color`), `edges` (`from`, `to`, `label`, `dashed`, `animated_dash`), optional `groups`, `title` |
| `card` | Rich notes, walkthrough explanations, fenced code blocks, and green `+` / red `-` bug-fix diffs with inline `` `code` `` &amp; `**bold**` | `title`, `text` (bullets, inline markdown, fenced blocks), optional `pointer_to` or `target_bbox` curved connector |
| `label` | Compact glass pill or `plain: true` floating text with optional connector | `text`, `font_size` (`9–64`), `bold`, `plain`, `anchor` or `x`/`y` |
| `widget` | Interactive live status widgets with in-place spring updates | `variant`: `scoreboard`, `checklist`, `progress`, `timer`, `metric`, `sparkline` |
| `spotlight` | Multi-cutout dark composited veil (`rect` or `circle`) with bottom shortcut hint pill | `bbox` / `element_id`, `shape`, `dim_opacity` (`0.1–0.88`), `padding`, `label` |
| `box`, `highlight` | Rounded focus frames (with optional corner brackets) and horizontal reveal highlighter bars | `bbox` / `x`/`y`/`w`/`h`, `corners`, `fill`, `dashed`, `animated_dash`, `ripple`, `label` |
| `circle`, `ellipse`, `ripple` | Animated draw-in outlines with spark tips and continuous 1–5 sonar pulse rings | `x`/`y`, `r` or `rx`/`ry`, `rings`, `fill`, `pulse`, `ripple`, `label` |
| `arrow`, `line`, `freehand` | Curved quadratic Bezier arrows (`OutBack` arrowheads), straight lines, and smoothed multi-point strokes | `from_x`/`from_y`/`to_x`/`to_y` (or `x1`/`y1`/`x2`/`y2`), `curved`, `curve`, `points`, `closed` |
| `step_badge` | Pop-in numbered circular step marker with right-aligned floating tag | `step` / `number`, `bbox` or `x`/`y`, `radius`, `label`, `ripple` |
| `laser`, `focus_dot` | Transient pointer dot with glowing halo and `0.36s` dissolving comet trail | `points` or `x`/`y`, `radius`, `color`, `ttl_seconds` |
| `image` | High-precision charts (bar, pie, line, scatter, candlestick), math plots, and dense UML/ER diagrams exported to dark transparent PNG via `run_python_code` | `path` (absolute local file path), `title`, `backdrop`, `keep_aspect_ratio`, `anchor` |
| `svg` | Bespoke lightweight vector icons, Venn diagrams, and minimal wireframes | Compact inline SVG 1.2 Tiny markup sanitized by `_sanitize_svg_markup` |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/screen-canvas-diagram.png" alt="Auto-layout architecture diagram with grouped services, diamond decision node, and labeled edges" loading="lazy"><figcaption><span class="badge">Diagram</span>Topological layout with groups &amp; labeled edges</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/screen-canvas-card-diff.png" alt="Rich callout card showing markdown bullets and green/red code diff with curved connector pointing to a highlighted box" loading="lazy"><figcaption><span class="badge">Card &amp; Diff</span>Code diff card + curved <code>pointer_to</code> connector</figcaption></figure>
</div>

### Live Widget Variants {#canvas-widgets}

- **`scoreboard`:** Spring-rolling live scores (`rows`: `[{"name": "Team A", "score": "12", "color": "cyan"}]`, up to 8 rows).
- **`checklist`:** Task or study checklist (`rows`: `[{"text": "Finish docs", "done": false}]`, up to 10 visible rows + `+N more...` overflow).
- **`progress`:** Animated percentage bar (`value`, `max`, `subtitle`) with critically-damped fill transitions.
- **`timer`:** Live ticking Pomodoro, countdown, or stopwatch (`duration_s`, `mode`: `"down"` or `"up"`, `paused`, `reset_timer`, `PAUSED`/`DONE` status badges, and a `6s` emerald completion pulse).
- **`metric` / `sparkline`:** KPI value with spring-rolled numbers, green/coral `+/-` delta badge, and gradient-filled trend sparkline (`display_value`, `delta`, `values`).

<figure class="screenshot-frame">
  <img src="/screenshots/ui/screen-canvas-widgets.png" alt="All five live Screen Canvas widgets side by side: Pomodoro timer, study checklist, build progress bar, rolling scoreboard, and latency sparkline metric" loading="lazy">
  <figcaption><span class="badge">Widgets</span>Timer · Checklist · Progress · Scoreboard · Sparkline Metric</figcaption>
</figure>

## SVG 1.2 Tiny &amp; PNG Media Rendering {#canvas-svg-rules}

Qt renders custom SVG items via `QSvgRenderer` (**SVG 1.2 Tiny**), while dense data visualizations render as local transparent PNGs via `type="image"`. Follow these six rules so every SVG displays cleanly with zero blank output:

1. Always include `xmlns="http://www.w3.org/2000/svg"` and an explicit numeric `viewBox="0 0 W H"` matching the item's aspect ratio.
2. Use only standard vector tags: `svg`, `defs`, `linearGradient`, `radialGradient`, `stop`, `g`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path`, `text`.
3. Do **not** use `<style>` blocks, `class` attributes, `<marker>` (`marker-end`/`marker-start`), `<filter>`, `<clipPath>`, `<foreignObject>`, `<script>`, `<image>`, event attributes, or external `http`/`file`/`data` URLs (all unsafe tags and external `href`/`url()` references are stripped automatically). Draw arrowheads explicitly with `<polygon points="..."/>`.
4. Do **not** use `rgba()` or `hsla()`. Use `#RRGGBB` hex colors paired with `fill-opacity` or `stroke-opacity`, and XML-escape `&`, `<`, and `>` inside text nodes.
5. Inline all visual attributes (`fill`, `stroke`, `stroke-width`, `opacity`, `font-family="Segoe UI"`, `font-size`, `font-weight`) directly on elements.
6. Place a dark obsidian backing card (`rx="16"`, `fill="#0B101D"`, `fill-opacity="0.93"`, `stroke="#1D6BFF"`, `stroke-width="1.8"`) behind diagrams with bright text (`#F8FAFC`, `#CBD5E1`) for readability over bright apps.

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/screen-canvas-svg.png" alt="Bespoke SVG 1.2 Tiny dual-brain routing diagram rendered at HiDPI on Screen Canvas" loading="lazy"><figcaption><span class="badge">SVG 1.2 Tiny</span>HiDPI <code>QSvgRenderer</code> vector graphic</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/screen-canvas-image.png" alt="Dark transparent PNG latency benchmark chart rendered inside a rounded Screen Canvas image frame" loading="lazy"><figcaption><span class="badge">PNG Image</span>High-precision chart via <code>type="image"</code></figcaption></figure>
</div>

## Layout, Motion &amp; Palette {#canvas-layout-palette}

- **Non-overlapping anchors &amp; virtual span:** Spread simultaneous floating items across `center`, `top_left`, `top_center`, `top_right`, `center_left`, `center_right`, `bottom_left`, `bottom_center`, and `bottom_right` — items sharing an anchor automatically stack vertically with a `12px` gap. Explicit coordinates support both `coord_mode="px"` and normalized `coord_mode="norm"` (`0`–`1000`), automatically expanding across multi-monitor virtual desktop bounds when coordinates extend off the primary display.
- **Semantic IDs &amp; groups:** Assign predictable IDs (such as `arch_diagram`, `pomodoro_timer`, `study_checklist`, `bug_diff_card`) and logical groups (`tutor`, `study_hud`, `debug`) so follow-up commands patch or clear individual items cleanly.
- **Choreography:** Pass `stagger_ms: 65` (clamped `0–800ms`) on multi-item batches for smooth staggered entrances, with `0.28s` fade-out and drift on removal.
- **Core palette (25 named colors + hex/RGB):** Supports `#RRGGBB`, `[R, G, B, A]`, and 25 built-in named tokens (`cyan`, `sky`, `blue`, `cobalt`, `indigo`, `violet`, `purple`, `lavender`, `pink`, `rose`, `red`, `coral`, `orange`, `amber`, `yellow`, `gold`, `green`, `emerald`, `mint`, `teal`, `white`, `slate`, `gray`, `grey`, `black`):

<div class="color-swatch-row">
  <span class="color-swatch" style="color: #00D4FF;"><span class="dot" style="background: #00D4FF;"></span>Cyan #00D4FF (Primary)</span>
  <span class="color-swatch" style="color: #7C6CF6;"><span class="dot" style="background: #7C6CF6;"></span>Violet #7C6CF6 (Agentic)</span>
  <span class="color-swatch" style="color: #34D399;"><span class="dot" style="background: #34D399;"></span>Mint #34D399 (Done / +)</span>
  <span class="color-swatch" style="color: #F59E0B;"><span class="dot" style="background: #F59E0B;"></span>Amber #F59E0B (Warning)</span>
  <span class="color-swatch" style="color: #F87171;"><span class="dot" style="background: #F87171;"></span>Coral #F87171 (Error / -)</span>
</div>

## Stateful Updates, Capture Hygiene &amp; ZMQ Sync {#canvas-state-verify}

- **Update, don't redraw:** Active IDs appear in `[ACTIVE_SCREEN_CANVAS]` / `[RUNTIME_STATE]`. Calling `action="update"` (or `restyle`) patches fields in-place with critically-damped springs (`tween_ms` `60–2000ms`), smooth color interpolation, rolling scoreboard numbers, checklist ticks, or timer pause/resume/reset without flashing or clearing the scene.
- **One-step visual verify:** `exclude_from_capture=true` stays active by default via `SetWindowDisplayAffinity(WDA_EXCLUDEFROMCAPTURE)` with automatic verification retry and `DwmFlush()` sync so `gui_controller` observations always see clean underlying windows. Calling `screen_canvas(action="verify")` toggles visibility for a verification frame (max width `1280`, JPEG quality `84`) and restores capture exclusion immediately.
- **Bidirectional ZMQ sync:** Embedded inside [Agent Panel](/documentation/agent-panel), Screen Canvas subscribes to `SCREEN_CANVAS` on TCP `:5555` and sends `canvas_ready` plus user clear/remove events (`Ctrl+Shift+X` / `Esc×2`) back over TCP `:5558` so `resync_screen_canvas()` replays active items, remaining TTLs, and capture flags automatically on reconnect. It can also run standalone via `python core/ui/AgentPanel/widgets/ScreenCanvasOverlay.py` (`tcp://127.0.0.1:5560`).

| Performance Technique | How It Works | Impact |
| --- | --- | --- |
| **Native DWM DIB surface** | Renders into a 32-bit premultiplied `QImage` / `CreateDIBSection` and blits dirty rectangles via `BitBlt` (falling back cleanly to Qt translucent mode if unavailable) | Tear-free glass transparency with rock-solid `WDA_EXCLUDEFROMCAPTURE` |
| **Zero-CPU static sleep** | Runs adaptive `50–144Hz` (`7–16ms`) + `timeBeginPeriod(1)` only while springs, pulses, or fades are active; drops to single-shot `_ttl_timer` wakeups when static | Near-zero idle CPU for sticky diagrams and checklists |
| **Baked LRU pixmap cache** | Caches static `card`, `label`, `widget`, `diagram`, and `image` renders (`48`-entry LRU) plus MD5-keyed SVG pixmaps | Fast dirty-region repaints even on multi-item scenes |

## Window Binding &amp; Tutorials {#canvas-window-binding}

For interactive step-by-step UI tutorials, `gui_controller(action="observe")` runs first to grab fresh grounded elements. Anchoring a `spotlight`, `box`, `circle`, `ripple`, `step_badge`, or `arrow` via `element_id` + `expected_text` resolves the window handle (`bind_hwnd`) automatically:

- **Live drag tracking:** Every `45ms`, `_on_watch_tick()` queries `DwmGetWindowAttribute(DWMWA_EXTENDED_FRAME_BOUNDS)` (with `GetWindowRect` fallback) and shifts bound annotations by the exact window delta (`_bind_offset`).
- **Focus-aware visibility:** When you Alt-Tab to another app or minimize the target window, bound highlights hide automatically instead of floating over the wrong window, and reappear the moment you return.
- **Collision-avoiding tags:** Floating labels and the spotlight hint pill automatically dodge overlapping cards and other tags so callouts stay readable.

<figure class="screenshot-frame">
  <img src="/screenshots/ui/screen-canvas-annotations.png" alt="Tutorial spotlight cutout dimming a mock editor while highlighting target buttons with numbered step badges, corner-bracket box, curved arrow, and ripple" loading="lazy">
  <figcaption><span class="badge">Tutorial Mode</span>Composited spotlight veil, step badges, corner-bracket box, curved arrow, and shortcut hint</figcaption>
</figure>

## Example Payload {#canvas-examples}

```json title="screen_canvas draw example"
{
  "action": "draw",
  "stagger_ms": 65,
  "items": [
    {
      "id": "pomodoro_timer",
      "group": "study_hud",
      "type": "widget",
      "variant": "timer",
      "title": "Deep Work Pomodoro",
      "anchor": "top_right",
      "duration_s": 1500,
      "mode": "down",
      "color": "cyan"
    },
    {
      "id": "study_checklist",
      "group": "study_hud",
      "type": "widget",
      "variant": "checklist",
      "title": "v3.0 Release Tasks",
      "anchor": "bottom_right",
      "rows": [
        { "text": "Audit v3 diff", "done": true },
        { "text": "Verify Screen Canvas docs", "done": false }
      ]
    }
  ]
}