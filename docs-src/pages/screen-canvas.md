---
title: "Screen Canvas"
description: "JARVIS OS Agent v3.0 Screen Canvas: native 60fps PyQt5 click-through desktop overlay for auto-layout diagrams, live widgets, code and diff cards, window-bound tutorials, transparent PNG visuals, and SVG 1.2 Tiny rendering."
updated: "2027-01-01"
published: "2027-01-01"
proficiency: "Intermediate"
---
# Screen Canvas {#screen-canvas}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>New in v3.0</span>
    <span class="ui-hero-badge">{{icon:palette}}60fps Spring Physics</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
  </div>
  <div class="ui-hero-title">Screen Canvas Studio</div>
  <p>Screen Canvas (<code>JarvisScreenCanvas</code>) is a native 60fps PyQt5 click-through desktop overlay powered by critically-damped spring physics, window binding, live ticking widgets, auto-layout diagrams, rich code/diff cards, transparent PNG images, and HiDPI SVG 1.2 Tiny rendering — floating right above your active apps without blocking mouse clicks.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:account_tree}}</div><h4>Auto-Layout Diagrams</h4><p>Pass nodes, edges, and groups — Screen Canvas computes clean topological layout and separates bi-directional edges automatically.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:timer}}</div><h4>Live State Widgets</h4><p>Pomodoro timers, stopwatches, checklists, animated progress bars, rolling scoreboards, and sparkline metrics update in-place.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:desktop_windows}}</div><h4>Window Binding</h4><p>Tutorial highlights anchored to UI elements lock to the target app window (<code>bind_hwnd</code>) and hide cleanly when you switch apps.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Hygiene</h4><p>Excluded from screen capture by default so GUI observations stay clean; one-step <code>verify</code> inspects your visual and restores exclusion.</p></div>
</div>

:::info icon=info
**Zero-hop clear reflex.** When `FAST_LOCAL_REFLEX_ENABLED=true`, asking JARVIS to clear the screen canvas (*"screen canvas saaf karo"*) runs `clear_screen_canvas()` locally without an LLM call.
:::

## Dual-Brain Split {#canvas-dual-brain}

Screen Canvas separates quick lightweight drawings from full stateful studio compositions across both brains (`tools/SystemTools/ScreenCanvasTool.py` and `core/ui/AgentPanel/widgets/ScreenCanvasOverlay.py`):

| Capability | FastBrain (`screen_draw`) | AgenticBrain (`screen_canvas`) |
| --- | --- | --- |
| **Supported actions** | `draw`, `clear` | `draw`, `update`, `remove`, `clear`, `list`, `visibility`, `verify`, `resync` |
| **Default group** | `fast_draw` (replaces prior fast items unless `keep_existing=true`) | Custom semantic `group` (defaults to `default`) |
| **Lifetime** | Auto-TTL applied by default | Sticky until cleared/removed, or explicit `ttl_seconds` |
| **Best for** | Quick timers, simple highlights, transient notes | Architecture diagrams, step-by-step UI tutorials, dashboards, diff cards, Python PNG charts, SVG graphics |

## Visual Primitives {#canvas-primitives}

| Primitive (`type`) | What It Renders | Key Fields |
| --- | --- | --- |
| `diagram` | Flowcharts, system architectures, pipelines, state machines (3–15 nodes) | `nodes` (`id`, `label`, `sublabel`, `shape`: `rect`/`pill`/`diamond`, `color`), `edges` (`from`, `to`, `label`, `animated_dash`), optional `groups` |
| `card` | Rich notes, walkthrough explanations, code snippets, and bug-fix diffs (`-` red deletions, `+` green additions) | `text` (bullets, `**bold**`, inline `` `code` ``, fenced blocks), optional `target_element_id` or `pointer_to` connector |
| `widget` | Interactive live status widgets | `variant`: `scoreboard`, `checklist`, `progress`, `timer`, `metric`, `sparkline` |
| `spotlight`, `box`, `circle`, `ripple`, `step_badge`, `arrow` | Persistent UI annotations and tutorial callouts | `element_id` + `expected_text` (auto-binds to app window) or coordinates |
| `laser`, `focus_dot` | Transient pointer highlights | Auto-fades in ~3.5 seconds |
| `image` | High-precision charts (bar, pie, line, scatter, candlestick), math plots, dense ER/UML diagrams rendered to dark transparent PNG via `run_python_code` | `path` (absolute path in temp dir), `anchor`, `backdrop=false` |
| `svg` | Bespoke lightweight vector icons, Venn diagrams, minimal wireframes | Compact inline SVG 1.2 Tiny markup validated by `sanitize_svg_markup` |

### Live Widget Variants {#canvas-widgets}

- **`scoreboard`:** Spring-rolling live scores (`rows`: `[{"name": "Team A", "score": "12", "color": "cyan"}]`).
- **`checklist`:** Task or study checklist (`rows`: `[{"text": "Finish docs", "done": false}]`).
- **`progress`:** Animated percentage bar (`value`, `max`, `subtitle`).
- **`timer`:** Live ticking Pomodoro, countdown, or stopwatch (`duration_s`, `mode`: `"down"` or `"up"`, `paused`, `reset_timer`).
- **`metric` / `sparkline`:** KPI value, `+/-` delta, and trend chart (`display_value`, `delta`, `values`).

## SVG 1.2 Tiny Rendering Rules {#canvas-svg-rules}

Qt renders custom SVG items via `QSvgRenderer` (**SVG 1.2 Tiny**). Follow these six rules so every SVG displays cleanly with zero blank output:

1. Always include `xmlns="http://www.w3.org/2000/svg"` and an explicit numeric `viewBox="0 0 W H"` matching the item's aspect ratio.
2. Use only standard vector tags: `svg`, `defs`, `linearGradient`, `radialGradient`, `stop`, `g`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path`, `text`.
3. Do **not** use `<style>` blocks, `class` attributes, `<marker>` (`marker-end`/`marker-start`), `<filter>`, `<clipPath>`, `<foreignObject>`, `<script>`, `<image>`, event attributes, or external `http`/`file`/`data` URLs. Draw arrowheads explicitly with `<polygon points="..."/>`.
4. Do **not** use `rgba()` or `hsla()`. Use `#RRGGBB` hex colors paired with `fill-opacity` or `stroke-opacity`, and XML-escape `&`, `<`, and `>` inside text nodes.
5. Inline all visual attributes (`fill`, `stroke`, `stroke-width`, `opacity`, `font-family="Segoe UI"`, `font-size`, `font-weight`) directly on elements.
6. Place a dark obsidian backing card (`rx="16"`, `fill="#0B101D"`, `fill-opacity="0.93"`, `stroke="#1D6BFF"`, `stroke-width="1.8"`) behind diagrams with bright text (`#F8FAFC`, `#CBD5E1`) for readability over bright apps.

## Layout, Motion & Palette {#canvas-layout-palette}

- **Non-overlapping anchors:** Spread simultaneous items across `center`, `top_right`, `top_left`, `bottom_right`, and `bottom_left`, or use explicit normalized coordinates (`coord_mode="norm"`, range `0`–`1000`). Items sharing the same anchor auto-stack vertically with clean spacing.
- **Semantic IDs & groups:** Assign predictable IDs (such as `arch_diagram`, `pomodoro_timer`, `study_checklist`, `bug_diff_card`) and logical groups (`tutor`, `study_hud`, `debug`) so follow-up commands patch or clear individual items cleanly.
- **Choreography:** Pass `stagger_ms: 65` on multi-item batches for cascade entrances.
- **Core palette:**

<div class="color-swatch-row">
  <span class="color-swatch" style="color: #00D4FF;"><span class="dot" style="background: #00D4FF;"></span>Cyan #00D4FF (Primary)</span>
  <span class="color-swatch" style="color: #7C6CF6;"><span class="dot" style="background: #7C6CF6;"></span>Violet #7C6CF6 (Agentic)</span>
  <span class="color-swatch" style="color: #34D399;"><span class="dot" style="background: #34D399;"></span>Mint #34D399 (Done / +)</span>
  <span class="color-swatch" style="color: #F59E0B;"><span class="dot" style="background: #F59E0B;"></span>Amber #F59E0B (Warning)</span>
  <span class="color-swatch" style="color: #F87171;"><span class="dot" style="background: #F87171;"></span>Coral #F87171 (Error / -)</span>
</div>

## Stateful Updates, Capture Hygiene & ZMQ Sync {#canvas-state-verify}

- **Update, don't redraw:** Active IDs appear in `[ACTIVE_SCREEN_CANVAS]` / `[RUNTIME_STATE]`. Calling `action="update"` with partial `updates` patches triggers smooth spring movement, color interpolation, rolling score changes, checklist ticks, or timer pause/resume/reset without flashing or wiping the scene.
- **One-step visual verify:** `exclude_from_capture=true` stays enabled by default so `gui_controller` observations see clean underlying desktop windows. Calling `screen_canvas(action="verify")` captures a clean verification frame (max width `1280`, JPEG quality `84`) and restores capture exclusion immediately.
- **Bidirectional ZMQ sync:** Scene updates publish as `SCREEN_CANVAS` payloads over ZeroMQ. `handle_canvas_feedback` and `resync_screen_canvas()` replay active items, remaining TTL, visibility, and capture-exclusion flags automatically if the overlay reconnects.

## Window Binding & Tutorials {#canvas-window-binding}

For interactive step-by-step UI tutorials, `gui_controller(action="observe")` runs first to grab fresh grounded elements. Anchoring a `spotlight`, `box`, `circle`, `ripple`, `step_badge`, or `arrow` via `element_id` + `expected_text` resolves the window handle (`bind_hwnd`) automatically — when you Alt-Tab to another app, those annotations hide cleanly instead of floating over the wrong window.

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
      "anchor": "bottom_right",
      "rows": [
        { "text": "Audit v3 diff", "done": true },
        { "text": "Rewrite docs", "done": false }
      ]
    }
  ]
}
```

## Troubleshooting {#canvas-trouble}

<details class="faq"><summary>Custom SVG renders blank or gets rejected{{icon:add}}</summary><div class="faq-body">Verify it follows all six SVG 1.2 Tiny rules — especially removing <code>&lt;style&gt;</code>, <code>&lt;marker&gt;</code>, <code>&lt;filter&gt;</code>, and <code>rgba()</code> colors. For dense charts or ER/UML diagrams, let AgenticBrain render a dark transparent PNG via <code>run_python_code</code> and display it with <code>type="image"</code>.</div></details>

<details class="faq"><summary>Screen Canvas items disappeared after an overlay restart{{icon:add}}</summary><div class="faq-body">Ask JARVIS to resync the canvas, or check <code>jarvis logs --source panel</code> for ZMQ errors. Bidirectional sync via <code>resync_screen_canvas()</code> replays active scene state automatically on reconnect.</div></details>

<details class="faq"><summary>GUI automation clicks seem blocked by an overlay{{icon:add}}</summary><div class="faq-body">Screen Canvas uses click-through window flags and defaults to <code>exclude_from_capture=true</code>. If a visual still gets in the way while reading underlying text, clear its group or say <em>"screen canvas saaf karo"</em>.</div></details>