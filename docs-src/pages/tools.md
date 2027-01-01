---
title: "Tools Reference"
description: "Complete JARVIS v3.0 tools catalog: 19 native AgenticBrain tools (including Screen Canvas and upgraded UIA+RapidOCR GUI automation) plus up to 5 FastBrain tools, parallel execution, ZMQ HITL gates, and hot-reload MCP tools."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Tools Reference {#tools}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>19 Native Tools</span>
    <span class="ui-hero-badge">{{icon:bolt}}5-Way Parallel</span>
    <span class="ui-hero-badge">{{icon:palette}}Screen Canvas</span>
    <span class="ui-hero-badge">{{icon:verified_user}}5 ZMQ HITL Gates</span>
    <span class="ui-hero-badge">{{icon:extension}}MCP Hot-Reload</span>
  </div>
  <div class="ui-hero-title">Native Tools Catalog</div>
  <p>AgenticBrain exposes 19 built-in tools dispatched through <code>executor.py</code> (running independent non-visual tools concurrently and sequencing visual GUI/canvas actions cleanly), while FastBrain runs a focused subset of up to 5 tools for low-latency commands. External MCP servers merge dynamically as <code>mcp__&lt;server&gt;__&lt;tool&gt;</code>.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:call_split}}</div><h4>Dual-Brain Split</h4><p>FastBrain runs quick OS actions, snippet search, Fast GUI, and <code>screen_draw</code>; AgenticBrain executes multi-step engineering, comms, full <code>screen_canvas</code>, and mobile tasks.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:speed}}</div><h4>Smart Batch Execution</h4><p><code>execute_tool_calls_batch</code> runs non-visual tools concurrently in parallel and sequences <code>gui_controller</code> / <code>screen_canvas</code> calls in order with abort short-circuiting.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:gpp_good}}</div><h4>Layered Safety</h4><p>5 outgoing comms actions pause behind ZMQ HITL cards, while GUI automation enforces <code>[SAFETY_BRAKE]</code>, <code>expected_text</code> checks, and Esc/mouse abort.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:extension}}</div><h4>MCP Extensible</h4><p>Any server added via <code>jarvis mcp add</code> or <code>Data/mcp_servers.json</code> hot-reloads straight into AgenticBrain without restarting.</p></div>
</div>

## Complete Native Tool Index {#tools-catalog}

<div class="tool-explorer" data-widget="tool-explorer">
  <div class="tool-explorer-top">
    <div class="tool-search-wrap">
      {{icon:search}}
      <input type="text" class="tool-search-input" data-tool-search placeholder="Filter 19 native tools by name, prerequisite, or safety..." autocomplete="off" aria-label="Filter native tools" />
    </div>
    <span class="tool-explorer-count" data-tool-count>Showing 19 of 19 tools</span>
  </div>
  <div class="tool-explorer-chips" role="tablist" aria-label="Filter tools by category">
    <button type="button" class="widget-chip active" data-tool-filter="all">All</button>
    <button type="button" class="widget-chip" data-tool-filter="both">FastBrain + Agentic</button>
    <button type="button" class="widget-chip" data-tool-filter="hitl">ZMQ HITL</button>
    <button type="button" class="widget-chip" data-tool-filter="guard">Safety Guard</button>
    <button type="button" class="widget-chip" data-tool-filter="free">Built-in / Local</button>
    <button type="button" class="widget-chip" data-tool-filter="auth">Login / Paired</button>
    <button type="button" class="widget-chip" data-tool-filter="key">API Key</button>
  </div>
</div>

Every native AgenticBrain tool alongside FastBrain's lightweight runtime subset (`system_controller`, `quick_web_search`, `gui`, `screen_draw`, and `escalate_to_agentic`):

| Tool | Brain | Prerequisites | Safety Layer |
| --- | --- | --- | --- |
| `ask_user` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill verify">Solo Modal</span> |
| `complete_task` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill free">Final Reply</span> |
| `memory_actions` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Local CPU</span> | <span class="tool-pill free">Read-Only</span> |
| `search_actions` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill key">TAVILY_API_KEY</span> <span class="tool-pill free">Partial Free</span> | <span class="tool-pill free">Read-Only</span> |
| `deep_research` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill key">TAVILY_API_KEY</span> | <span class="tool-pill free">Saves .md</span> |
| `file_operations` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill guard">No Delete · Secret Filter</span> |
| `execute_terminal_command` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill guard">Destroyer Blocker</span> |
| `run_python_code` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill guard">Regex Safety · 120s Cap</span> |
| `email_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">jarvis login --mail</span> | <span class="tool-pill hitl">HITL on send</span> |
| `whatsapp_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">jarvis login --whatsapp</span> | <span class="tool-pill hitl">HITL on send</span> |
| `telegram_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">jarvis login --telegram</span> | <span class="tool-pill hitl">HITL on send</span> |
| `calendar_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">jarvis login --calendar</span> | <span class="tool-pill free">Direct API</span> |
| `system_controller` | <span class="tool-pill brain">Both</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill guard">OS Process Shields</span> |
| `clipboard_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill free">Local OS</span> |
| `gui_controller` | <span class="tool-pill brain">Both</span> | <span class="tool-pill free">Local UIA + RapidOCR</span> | <span class="tool-pill guard">Safety Brake + Abort</span> |
| `screen_canvas` | <span class="tool-pill brain">Both</span> | <span class="tool-pill free">PyQt5 Overlay</span> | <span class="tool-pill verify">Capture Excluded</span> |
| `image_command` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill key">IMAGE_GEN_API_KEY</span> <span class="tool-pill free">Horde Fallback</span> | <span class="tool-pill free">Local Save</span> |
| `mobile_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">Termux Paired</span> | <span class="tool-pill hitl">HITL on SMS & Call</span> |
| `file_transfer_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">Termux Paired</span> | <span class="tool-pill guard">Space Check + Token Auth</span> |

:::info icon=bolt
**FastBrain's 5-tool subset:** FastBrain uses `system_controller` (including `live_vision` toggle and `screenshot`), `quick_web_search` (2-result basic snippet), `gui` (when `FAST_GUI_ENABLED=true`, up to `FAST_GUI_MAX_STEPS=6`), `screen_draw` (`draw` and `clear` with auto-TTL), and `escalate_to_agentic` (transfers prewarmed snapshots and prior chain context to AgenticBrain).
:::

## Agent Control & Clarification {#tools-control}

| Tool | Actions & Behavior | Key Rules |
| --- | --- | --- |
| `ask_user` | Opens the warm `InputPopup` in Clarification Mode with `question` and optional `placeholder`, returning the user's answer as ground truth | Runs solo; pauses timeout clock via `consume_confirmation_wait_time()`; suppresses background STT while open; restores previous window focus afterward |
| `complete_task` | Terminates the AgenticBrain loop and delivers the final Markdown `response` to `TypingPopup` and TTS | Requires verified tool observations first; starts with an emotion tag such as `[focused]` or `[cheerful]` |

## Memory & Knowledge Retrieval {#tools-memory}

| Tool | Actions & Behavior | Limits & Details |
| --- | --- | --- |
| `memory_actions` | Unified `search_memory` (`query`, `kind`: `fact`, `preference`, or `all`) against `memories.jsonl`, plus `recent_logs` (short 1–2 word keyword filter across episodic logs) | Read-only; background Hybrid Memory handles writes automatically. Pass `query: "all", kind: "all"` for full profile recall. Preserves exact proper nouns |
| `search_actions` (`vault`) | Queries the local hybrid RAG index (BM25 + ChromaDB with RRF fusion) across `Documents` and folders added in the Unified Portal | Returns file path, size, and `COMPLETE FILE` vs. `PARTIAL FILE` status so partial hits can be expanded with `file_operations` (`view`) |

## Search, Webpage Reader & Deep Research {#tools-search}

`search_actions` routes through `SearchHub.py` and supports up to 4 parallel sources (`web`, `arxiv`, `youtube`, `read_webpage`):

| Tool / Parameter | Backend & Key | Output & Constraints |
| --- | --- | --- |
| `search_actions` → `web` | Tavily Advanced Search (`TAVILY_API_KEY`) | Multi-source web search; FastBrain uses basic 2-snippet `quick_web_search` |
| `search_actions` → `read_webpage` | Tavily Extract API (`TAVILY_API_KEY`) | Clean Markdown extraction for JavaScript-heavy webpages |
| `search_actions` → `arxiv` | ArXiv API (zero key) | Relevance-ranked academic papers with metadata, abstract, and PDF links |
| `search_actions` → `youtube` | YouTube Transcript API (zero key) | Extracts transcripts from YouTube URLs or IDs with Hindi/Indian-first language fallbacks |
| `deep_research` | Tavily Pro Async Research (`TAVILY_API_KEY` + optional `GEMINI_API_KEY`) | Default timeout **`420s`** via `DEEP_RESEARCH_TIMEOUT`; saves cited Markdown reports to `Documents/Jarvis/DeepResearch/` |

## Software Engineering & Execution {#tools-engineering}

| Tool | Supported Actions | Safety Guards & Limits |
| --- | --- | --- |
| `file_operations` | `repo_map`, `view` (single or batch `file_paths`, line range, inline image viewing), `replace_block` (exact diff match), `create` (single or batch `files[]`) | **No delete action exposed**; secret files (`.env*`) excluded from `repo_map`; syntax-verifies `.py` writes with `py_compile` |
| `execute_terminal_command` | Stateful CMD/Bash session preserving working directory across calls, plus `ssh` | Default 30s timeout (auto-extends for heavy installs); built-in destroyer blocker prevents format/diskpart/destructive wipe commands |
| `run_python_code` | Executes UTF-8 Python scripts inheriting active terminal working directory | Hard `120s` timeout with process-tree kill; blocks lethal OS/registry mutations and catches truncated payloads |

## Communication & Calendar {#tools-comms}

Outgoing messages on Email, WhatsApp, and Telegram always pause behind the Agent Panel ZMQ HITL card (locked recipient, inline edit support). Read/fetch calls execute directly:

| Tool | Exposed Actions | Setup & Practical Constraints |
| --- | --- | --- |
| `email_action` | `send` (single attachment, contact book lookup, <span class="tool-pill hitl">HITL</span>) and `fetch` (`start_date` required in `YYYY-MM-DD`, optional `end_date`, `query`, `mark_as_read`) | Requires `jarvis login --mail` (IMAP/SMTP App Password). Email deletion is not exposed |
| `whatsapp_action` | `send` (text + optional `file_path`, <span class="tool-pill hitl">HITL</span>) and `fetch` (both `start_date` and `end_date` required in `YYYY-MM-DD`) | Requires `jarvis login --whatsapp` and local Baileys server. **Numeric phone numbers only** — looks up via `memory_actions`, `mobile_action(search_contacts)`, or `ask_user` |
| `telegram_action` | `send` (text + optional `file_paths[]`, <span class="tool-pill hitl">HITL</span>) and `fetch` (both `start_date` and `end_date` required in `YYYY-MM-DD`) | Requires `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, and `jarvis login --telegram`. Username without `@` or full phone with country code |
| `calendar_action` | `create` (both `start_time` and `end_time` required in absolute format), `check`, and `delete` (prefer `event_id` from `check`) | Requires `jarvis login --calendar` (Google Calendar OAuth2) |

## System Control, Apps & Clipboard {#tools-system}

| Tool | Capabilities | Built-In Safeguards & Fallbacks |
| --- | --- | --- |
| `system_controller` | `apps_to_open`, `apps_to_close`, `urls_to_open`, `youtube_play`, `volume` (`set`/`increase`/`decrease`/mute), `brightness` (`set`/`increase`/`decrease`), `system_action` (`lock`, `sleep`, `screenshot`), plus `live_vision` toggle in FastBrain | **Safe Close (`close_any_app_detailed`):** Protects critical Windows processes and reports `closed`, `pending_save` (unsaved dialogs preserved), and `not_running` accurately |
| `clipboard_action` | `read` and `write` on the Windows clipboard via `pyperclip` | Zero setup; distinct from Android cross-device clipboard sync |

## Unified GUI Automation {#tools-gui}

v3.0 unifies FastBrain (`gui`) and AgenticBrain (`gui_controller`) on one **UIA-first adaptive RapidOCR** engine (`tools/SystemTools/GuiTools.py`) paired with the 60fps `ScreenActionOverlay`:

| Action / Control | What It Does | Key Mechanisms |
| --- | --- | --- |
| `observe` | Returns foreground window header, flags (`[MODAL/DIALOG]`, `[MAXIMIZED]`, `[ON_SECONDARY_MONITOR]`), zoned numbered elements (`[DIALOG]`, `[TOP]`, `[MAIN]`, `[LEFT]`, `[RIGHT]`, `[TASKBAR]`), and optional annotated JPEG | Auto-observe runs automatically after every action; `scope='auto'` or `'full'`; `ocr='auto'`, `'on'`, or `'off'`; Chromium UIA depth boost + browser webpage-body RapidOCR |
| `click_by_id`, `double_click_by_id`, `right_click_by_id` | Targets numbered element IDs from the latest observation | Requires exact `expected_text` match with fuzzy recovery hints; smooth Bezier cursor glide; AgentPanel/overlay capture exclusion + click-dodge |
| `type`, `press_key`, `hotkey`, `scroll_up`, `scroll_down`, `drag_and_drop`, raw `click` | Full keyboard/mouse control with `clear_first`, `press_enter`, and fast Unicode paste | Works in `TEXT_ONLY_GUI` mode when the active model is non-vision (`GUI_VISION_MODE=off` or unsupported model) |
| `sequence`, `focus_window`, `list_windows`, `wait`, `zoom_region` | Batch 2–6 deterministic same-screen steps, pull windows onto primary monitor, wait for UI changes, or run 2× local OCR on tiny crowded regions | Adaptive per-step settle delays; stops sequences immediately if foreground window changes |
| Safety & Abort | Protects Delete, Uninstall, Format, Send, Payment, Logout, and Reset targets | Emits **`[SAFETY_BRAKE]`** (agent must call `ask_user` and retry only with `confirmed_risky=true`); `Esc` or mouse movement triggers immediate **`[GUI_ABORTED]`** |

## Screen Canvas Studio {#tools-canvas}

`screen_canvas` (AgenticBrain) and `screen_draw` (FastBrain) drive the native 60fps click-through `ScreenCanvasOverlay`:

| Action | Availability | Capabilities |
| --- | --- | --- |
| `draw` | Fast (`screen_draw`) & Agentic (`screen_canvas`) | Renders auto-layout `diagram`, rich `card` (code/diff), live `widget` (`scoreboard`, `checklist`, `progress`, `timer`, `metric`, `sparkline`), annotations (`spotlight`, `box`, `circle`, `ripple`, `step_badge`, `arrow`, `laser`, `focus_dot`), transparent PNG `image`, and SVG 1.2 Tiny `svg` |
| `clear` | Fast & Agentic | Clears all items or a specific `group` |
| `update`, `remove`, `list`, `visibility`, `verify`, `resync` | Agentic only | Partial spring-animated patches (tick checklists, roll scores, pause/reset timers), capture exclusion toggle, 1-step clean screenshot `verify`, and bidirectional ZMQ `resync` |

Full guide, SVG 1.2 Tiny rules, and window-binding details: [Screen Canvas](/documentation/screen-canvas).

## Image Generation & Android Bridge {#tools-creative-mobile}

| Tool | Actions & Pipeline | Outputs & Fallbacks |
| --- | --- | --- |
| `image_command` | `generate` (text-to-image) and `edit` (image-to-image via `target_file`) | Calls `IMAGE_GEN_*` primary endpoint with optional Flux/AI Horde fallback; saves locally under `Documents/Jarvis/GeneratedImages/` and opens cleanly without crashing Qt panels |
| `mobile_action` | 15 structured Termux:API actions plus guarded `raw_command` | `send_sms` and `make_call` enforce Agent Panel <span class="tool-pill hitl">HITL</span> gates. See [Android Bridge](/documentation/android) |
| `file_transfer_action` | Batch `pc_to_mobile` / `mobile_to_pc`, live `job_id` status, and `cancel` | Token-authenticated HTTP transfers with destination free-space checks and resumable background jobs |

## External MCP Tools {#tools-mcp}

External servers added via `jarvis mcp add` or `Data/mcp_servers.json` auto-load into AgenticBrain as `mcp__<server>__<tool>` and hot-reload within ~2 seconds. Full walkthrough: [MCP Servers](/documentation/mcp).

## Example Commands {#tools-examples}

| What You Say or Type | Brain & Tools Triggered |
| --- | --- |
| *"Volume 60 kar do aur VS Code kholo"* | Local Reflex (0ms, zero LLM call) |
| *"Chrome kholo aur aaj ka weather batao"* | FastBrain multi-intent → `system_controller` + `quick_web_search` |
| *"Screen par ek 25 minute Pomodoro timer lagao"* | FastBrain → `screen_draw` (`timer` widget) |
| *"Is architecture ka diagram screen pe banao aur niche checklist add karo"* | AgenticBrain → `screen_canvas` (`diagram` + `checklist` widget) |
| *"Ye screen par kya error hai?"* (with Live Vision ON) | FastBrain → `VisionFrameBuffer` using `FAST_BRAIN_MODEL` |
| *"Windows Settings mein jaake Dark mode toggle karo"* | FastBrain `gui` (or Agentic `gui_controller`) → UIA-first `sequence` |
| *"Is repo ka login bug fix karo aur pytest chalao"* | AgenticBrain → `file_operations` + `execute_terminal_command` |
| *"Aaj ke unread emails lao aur Rahul ko update bhejo"* | AgenticBrain → `email_action` (`fetch`) + `email_action` (`send` via ZMQ HITL) |