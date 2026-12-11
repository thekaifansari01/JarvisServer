---
title: "Tools Reference"
description: "Complete catalog of all 18 native AgenticBrain tools and 3 FastBrain tools in JARVIS: ask_user clarification, 5-tier memory and vault RAG, 4-way parallel search and Tavily Pro deep research, file operations, stateful terminal and Python execution with safety guards, Gmail, WhatsApp, Telegram, Google Calendar, system and app control, Hybrid UIA and RapidOCR GUI automation, image generation, Android bridge, and MCP external tools."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Tools Reference {#tools}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>18 Native Tools</span>
            <span class="ui-hero-badge">{{icon:bolt}}5-Way Parallel</span>
            <span class="ui-hero-badge">{{icon:verified_user}}5 ZMQ HITL Gates</span>
            <span class="ui-hero-badge">{{icon:extension}}MCP Hot-Reload</span>
          </div>
          <div class="ui-hero-title">Native Tools Catalog</div>
          <p>AgenticBrain exposes 18 built-in tools defined in <code>Prompts.py</code> and dispatched in parallel (up to 5 workers per step) by <code>executor.py</code>, while FastBrain runs a focused 3-tool subset for sub-2-second commands. External MCP servers merge dynamically as <code>mcp__&lt;server&gt;__&lt;tool&gt;</code>.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:call_split}}</div><h4>Dual-Brain Split</h4><p>FastBrain handles quick OS actions and snippet search; AgenticBrain executes multi-step engineering, comms, GUI, and mobile workflows.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:speed}}</div><h4>Parallel Dispatch</h4><p>Independent tools in the same agent step run concurrently via <code>ThreadPoolExecutor(max_workers=5)</code> with per-tool timings in the console.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:gpp_good}}</div><h4>Layered Safety</h4><p>5 outgoing comms actions pause behind ZMQ HITL cards (300s timeout), while terminal, Python, app closer, and GUI tools enforce native guards.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:extension}}</div><h4>MCP Extensible</h4><p>Any server added via <code>jarvis mcp add</code> or <code>Data/mcp_servers.json</code> hot-reloads straight into <code>get_all_tools()</code> without restarts.</p></div>
        </div>

## Complete Native Tool Index {#tools-catalog}

<div class="tool-explorer" data-widget="tool-explorer">
  <div class="tool-explorer-top">
    <div class="tool-search-wrap">
      {{icon:search}}
      <input type="text" class="tool-search-input" data-tool-search placeholder="Filter 18 native tools by name, prerequisite, or safety..." autocomplete="off" aria-label="Filter native tools" />
    </div>
    <span class="tool-explorer-count" data-tool-count>Showing 18 of 18 tools</span>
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

Every native tool registered for AgenticBrain, alongside FastBrain's lightweight runtime tools (`system_controller`, `quick_web_search`, and `escalate_to_agentic`):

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
| `system_controller` | <span class="tool-pill brain">Both</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill guard">27 OS Process Shields</span> |
| `clipboard_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Built-in</span> | <span class="tool-pill free">Local OS</span> |
| `gui_controller` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill free">Local UIA + OCR</span> | <span class="tool-pill verify">expected_text + FailSafe</span> |
| `image_command` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill key">IMAGE_GEN_API_KEY</span> <span class="tool-pill free">Horde Fallback</span> | <span class="tool-pill free">Local Save</span> |
| `mobile_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">Termux Paired</span> | <span class="tool-pill hitl">HITL on SMS & Call</span> |
| `file_transfer_action` | <span class="tool-pill brain">Agentic</span> | <span class="tool-pill auth">Termux Paired</span> | <span class="tool-pill guard">Space Check + Token Auth</span> |

:::info icon=bolt
**FastBrain multi-intent tools:** FastBrain can emit multiple tool calls in a single turn using `system_controller` (apps, URLs, YouTube, volume, brightness, lock, sleep, screenshot) and `quick_web_search` (2-result Tavily basic snippet capped at 1,000 chars). Any request outside those scopes automatically invokes `escalate_to_agentic` for full AgenticBrain handoff.
:::

## Agent Control & Clarification {#tools-control}

| Tool | Actions & Behavior | Key Rules |
| --- | --- | --- |
| `ask_user` | Opens the cyan Input Popup in Clarification Mode with `question` and optional `placeholder`, returning the user's reply as verified ground truth | Must be invoked alone in a step; pauses loop timeout clock via `consume_confirmation_wait_time()`; mutes background STT; never repeats if the user dismisses the popup |
| `complete_task` | Terminates the AgenticBrain loop and delivers the final Markdown `response` to Typing Popup and TTS | Requires verified tool observations first; always begins with an emotion tag such as `[focused]` or `[cheerful]` |

## Memory & Knowledge Retrieval {#tools-memory}

| Tool | Actions & Behavior | Limits & Details |
| --- | --- | --- |
| `memory_actions` | `recent_logs` (keyword-filtered episodic history: 2 days raw + 13 days summarized) or `lifetime_recall` (array of `entity` + `relation` lookups against the NetworkX graph) | Runs 100% locally on CPU via `BAAI/bge-small-en-v1.5`; pass one key per call; querying `entity: "User"` requires an explicit uppercase `relation` (e.g. `LIVES_IN`, `COLLEGE`) |
| `search_actions` (`vault`) | Queries the local hybrid RAG index (BM25 + ChromaDB fused with RRF) across `Documents` and any folders added in the Unified Portal | Returns file name, absolute path, size, chunk count, and `COMPLETE FILE` vs. `PARTIAL FILE` status so the agent avoids redundant reads |

## Search, Webpage Reader & Deep Research {#tools-search}

`search_actions` runs through `SearchHub.py`, which executes up to **4 sources in parallel** (`web`, `arxiv`, `youtube`, `read_webpage`) and preserves successful results even if one source fails:

| Tool / Parameter | Backend & Key | Output & Constraints |
| --- | --- | --- |
| `search_actions` → `web` | Tavily Advanced Search (`TAVILY_API_KEY`) | Top 5 sources with up to 20,000 chars raw content per source (combined observation capped at 15,000 chars); FastBrain uses basic 2-snippet `quick_web_search` (max 1,000 chars) |
| `search_actions` → `read_webpage` | Tavily Extract API (`TAVILY_API_KEY`) | Extracts clean Markdown from JavaScript-heavy webpages; truncated at 15,000 chars to protect context window |
| `search_actions` → `arxiv` | ArXiv API (zero key) | Top 3 relevance-ranked papers with title, publish date, category, authors, abstract, paper link, and direct PDF link |
| `search_actions` → `youtube` | YouTube Transcript API (zero key) | Supports standard links, `youtu.be`, Shorts, embed, live, and raw 11-char IDs; prioritizes 12 languages with Hindi/Indian-first order (`hi`, `en`, `en-IN`, `ur`, `pa`, `mr`, `gu`, `bn`, `ta`, `te`) before falling back to auto-generated captions; fails if captions are disabled or age/region-restricted |
| `deep_research` | Tavily Pro Async Research (`TAVILY_API_KEY` + optional `GEMINI_API_KEY`) | Polls every 10s (default timeout `240s` via `DEEP_RESEARCH_TIMEOUT`), appends clickable references, auto-names via Gemini (or safe slug fallback), and saves Markdown reports to `Documents/Jarvis/DeepResearch/` |

## Software Engineering & Execution {#tools-engineering}

| Tool | Supported Actions | Safety Guards & Limits |
| --- | --- | --- |
| `file_operations` | `repo_map`, `view` (single or batch `file_paths` + line range + inline image inspection for `.png`/`.jpg`/`.jpeg`/`.webp`/`.gif`), `replace_block` (exact single-match diff), `create` (single or batch `files[]`) | **No delete action exposed**; `repo_map` defaults to depth 6 / 200 files / 1 MB cap and auto-blocks `.env*` secret files plus build/venv folders; `view` truncates head+tail at 15,000 chars; batch `create` allows up to 10 files (10 MB/file cap); every `.py` create/edit runs automatic `py_compile` syntax verification |
| `execute_terminal_command` | Persistent stateful CMD/Bash session that preserves working directory (`cd`) across calls, plus direct `ssh` command execution | Default 30s timeout auto-extends to **180s** for heavy installs (`pip`, `npm`, `git clone`, `winget`); 50,000-char output truncation; built-in `_is_system_destroyer` auto-blocker rejects disk/partition tools (`format`, `diskpart`, `bcdedit`, `vssadmin`, `Clear-Disk`) and recursive wipes targeting drive roots, Windows system folders, or user home |
| `run_python_code` | Executes temporary UTF-8 Python scripts inheriting the active terminal working directory | Hard **120s timeout** with recursive process-tree kill; `is_python_code_safe()` blocks `winreg`, `ExitWindows`, lethal `rmtree`/delete targets, and destructive shell calls; detects server-side LLM output truncation and guides recovery |

## Communication & Calendar {#tools-comms}

Outgoing messages on Email, WhatsApp, and Telegram always pause at the Agent Panel ZMQ confirmation gate (locked recipient, inline body/subject edit, 300s timeout). Read and fetch actions execute directly:

| Tool | Exposed Actions | Setup & Practical Constraints |
| --- | --- | --- |
| `email_action` | `send` (single attachment, optional `tools/Messanger/contact_book.json` lookup, <span class="tool-pill hitl">HITL</span>) and `fetch` (date range `YYYY-MM-DD`, Gmail `X-GM-RAW` queries, optional `mark_as_read`) | Requires `jarvis login --mail` (IMAP/SMTP App Password). Uses `BODY.PEEK[]` so fetched emails remain unread unless requested; saves full fetched JSON dumps to `Data/SessionCookies/FetchedEmails/` and downloads attachments to `Documents/Jarvis/MediaVault/Email_Attachments/`. **Email deletion is intentionally not exposed to the agent** |
| `whatsapp_action` | `send` (text, image, video, document, or `.ogg` PTT voice note, <span class="tool-pill hitl">HITL</span>) and `fetch` (date range `YYYY-MM-DD`) | Requires `jarvis login --whatsapp` and local Baileys server (`:3000`). Accepts **numeric phone numbers only** (no contact names), verifies registration via `onWhatsApp`, and auto-prepends country code `91` to bare 10-digit numbers. `fetch` reads from the local Baileys SQLite DB up to **250 messages** per query |
| `telegram_action` | `send` (text and multi-file `file_paths[]`, <span class="tool-pill hitl">HITL</span>) and `fetch` (UTC date range `YYYY-MM-DD`) | Requires `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, and `jarvis login --telegram`. Accepts Telegram usernames or international phone numbers and pulls live history directly from Telegram servers via Telethon |
| `calendar_action` | `create`, `check`, and `delete` (by `event_id` or `summary_query`) | Requires `jarvis login --calendar` (Google Calendar OAuth2); executes directly without ZMQ HITL card |

## System Control, Apps & Clipboard {#tools-system}

| Tool | Capabilities | Built-In Safeguards & Fallbacks |
| --- | --- | --- |
| `system_controller` | `apps_to_open`, `apps_to_close`, `urls_to_open`, `youtube_play`, volume (`set`/`increase`/`decrease`), brightness (`set`/`increase`/`decrease`), and `system_action` (`lock`, `sleep`; plus `screenshot` via FastBrain) | **Smart Open (`open_any.py`):** Resolves local files/folders, UNC paths, `%ENV%` paths, `file://` URIs, Windows URIs (`ms-settings:`, `mailto:`, `tel:`), localhost/IPs, 14 built-in web shortcuts, Windows built-ins, and fuzzy `AppOpener` matches; falls back to `https://www.<brand>.com` for unmatched 1–2 word names.<br>**Safe Close (`close_any.py`):** Protects **27 critical Windows processes** plus JARVIS and all managed child services; closes File Explorer windows via `WM_CLOSE` without killing `explorer.exe`; preserves unsaved editor prompts (VS Code, Notepad, Word, Excel, PowerPoint); supports 50+ app aliases, UWP windows, and closing specific opened file windows.<br>**Volume fallback:** Uses `pycaw` first, falling back to native Windows `WM_APPCOMMAND` messages if audio COM fails |
| `clipboard_action` | `read` and `write` on the local Windows clipboard via `pyperclip` | Zero setup. Separate from Mobile Bridge's cross-device phone clipboard sync (`clipboard_get` / `clipboard_set`) |

## Visual GUI Automation {#tools-gui}

`gui_controller` powers desktop visual interaction using a **Hybrid Windows UI Automation (UIA) + RapidOCR (ONNX Runtime)** Set-of-Mark pipeline — fully local with no OpenCV dependency:

| Stage / Action | What It Does | Safety & Accuracy Mechanisms |
| --- | --- | --- |
| `observe` | Captures a DPI-aware screenshot, walks the active foreground window + taskbar UIA tree alongside RapidOCR text detection, and merges up to **200 numbered elements** (blue boxes for UIA, red boxes for OCR, yellow ID badges) | MD5 screen-hash caching reuses elements when the screen is unchanged; returns both the annotated PNG inline and a coordinate/role listing |
| `click_by_id`, `double_click_by_id`, `right_click_by_id` | Clicks a numbered element from the latest `observe` list | Mandatory `expected_text` verification rejects mismatched IDs before clicking and returns fuzzy close-match hints; before/after screen-diff check warns the agent if the UI did not change |
| `type`, `press_key`, `hotkey`, `scroll_up`, `scroll_down`, `drag_and_drop`, raw `click`/`hover` | Full keyboard and mouse control with optional `clear_first`, `press_enter`, and `wait_after_action` | Non-ASCII (Hindi/Unicode) and multiline strings automatically fall back to clipboard paste (`Ctrl+V`); PyAutoGUI corner FailSafe immediately aborts automation if the mouse hits a screen corner |

## Image Generation & Android Bridge {#tools-creative-mobile}

| Tool | Actions & Pipeline | Outputs, Fallbacks & Limits |
| --- | --- | --- |
| `image_command` | `generate` (text-to-image) and `edit` (image-to-image on an existing local file via `target_file`) | `generate` runs a FastBrain prompt enhancer (turns raw or Hinglish requests into 60–100 word cinematic English prompts), calls your primary OpenAI-compatible image endpoint (1024×1024 PNG), and auto-falls back to free **AI Horde** with negative prompts and spoken wait-time updates. `edit` runs exclusively through AI Horde `img2img`. Images save to `Documents/Jarvis/GeneratedImages/` and open automatically on screen |
| `mobile_action` | 15 structured Termux:API actions (`search_contacts`, `read_sms`, `send_sms`, `call_logs`, `make_call`, `get_notifications`, `dismiss_notification`, `set_wallpaper`, `open_on_phone`, `find_phone`, `location`, `device_status`, `record_audio`, `dialog_prompt`, `raw_command`) | `send_sms` and `make_call` always trigger Agent Panel <span class="tool-pill hitl">HITL</span> cards; `raw_command` explicitly blocks bypassing SMS/call HITL. Full setup and action reference: [Android Bridge](/documentation/android) |
| `file_transfer_action` | Batch `pc_to_mobile` / `mobile_to_pc` transfers over local WiFi plus live `job_id` progress check and `cancel` | Files over **50 MB** auto-run asynchronously in the background with HTTP `Range` resume, 50 MB destination free-space verification, and `__latest_photo__` / `__latest_screenshot__` shortcuts. Saves to `/sdcard/JarvisShare/` (phone) or `Documents/Jarvis/JarvisShare/` (PC) |

## External MCP Tools {#tools-mcp}

Any server configured via `jarvis mcp add` or `Data/mcp_servers.json` is merged dynamically into AgenticBrain by `get_all_tools()` and dispatched in parallel alongside native tools as `mcp__<server>__<tool>`. Changes hot-reload within ~2 seconds without restarting JARVIS. Full setup: [MCP Integration](/documentation/mcp).

## Example Commands {#tools-examples}

| What You Say or Type | Brain & Tools Triggered |
| --- | --- |
| *"Chrome kholo aur aaj ka weather batao"* | FastBrain multi-intent → `system_controller` + `quick_web_search` |
| *"Is repo ka structure dekh kar login bug fix karo aur pytest chalao"* | AgenticBrain → `file_operations` (`repo_map`, `view`, `replace_block`) + `execute_terminal_command` |
| *"Aaj ki unread emails fetch karo aur client ko status mail bhejo"* | AgenticBrain → `email_action` (`fetch`) + `email_action` (`send` via ZMQ HITL card) |
| *"Cyberpunk wallpaper banao aur phone ke lockscreen par laga do"* | AgenticBrain → `image_command` + `file_transfer_action` + `mobile_action` (`set_wallpaper`) |
| *"Is YouTube link ko summarize karo aur notes mein save kar do"* | AgenticBrain → `search_actions` (`youtube`) + `file_operations` (`create`) |
