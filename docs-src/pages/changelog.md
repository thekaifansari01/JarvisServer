---
title: "Changelog"
description: "JARVIS OS Agent release history following Keep a Changelog and Semantic Versioning — covering the v3.0.0 major upgrade (Deepgram Nova-3 + Flux 48kHz TTS, Screen Canvas, Unified Mem0-style memory, Live Vision, Liquid Obsidian UI, native Windows launcher) plus v2.0.0 and v1.x releases."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Changelog {#changelog}

Every notable change to JARVIS OS Agent. Follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) conventions and [Semantic Versioning](https://semver.org/).

## v3.0.0 — 2027-01-10 (Target Release) {#changelog-v3-0-0}

**Major architecture upgrade across 76 files: Deepgram Nova-3 + Flux 48kHz voice stack, 60fps Screen Canvas Studio, dual-brain Live Vision Co-Pilot, unified Mem0-style memory, unified UIA + RapidOCR GUI engine, Liquid Obsidian overlays, native Windows launcher, and sleep/wake recovery.**

### Added

- **Deepgram Nova-3 STT &amp; Flux 48kHz TTS Stack:**
  - Migrated TTS (`core/voice/tts_engines.py`) to **Deepgram Flux streaming** (`flux-vikram-hi`, 48kHz native Int16 PCM playback, locked prosody defaults, context pacing via `ContextPacingController`, barge-in `playback_offset_ms` tracking, session prewarm/keepalive, spaced token streaming, and automatic **Edge-TTS** `hi-IN-MadhurNeural` fallback)
  - Upgraded STT (`core/voice/stt_engines.py`) to **Deepgram Nova-3 streaming** (`multi`, `en,hi` hints, dynamic keyterm boosting, confidence and voiced-duration anti-hallucination gates) paired with **Silero ONNX VAD (v5/v4)** + `AmbientNoiseTracker` hysteresis, `HinglishNormalizer` (Devanagari, Gurmukhi, Gujarati, Urdu transliteration), and warm Azure wake word / Vosk fallback
  - Added **`Ctrl+Shift+Space`** instant voice hotkey, FIFO **Fast Chain** queue (up to 8 commands), 6.5s TTS-synced follow-up listening window, and non-destructive `"stop"` speech/chain cancellation
- **60fps Screen Canvas Studio (`ScreenCanvasOverlay.py` + `ScreenCanvasTool.py`):**
  - Dual-brain click-through desktop overlay driven by `screen_draw` (FastBrain) and `screen_canvas` (AgenticBrain)
  - Supports auto-layout `diagram` (nodes, edges, groups), rich code/diff `card`, live `widget` (`scoreboard`, `checklist`, `progress`, `timer`, `metric`, `sparkline`), transparent PNG `image`, validated **SVG 1.2 Tiny** `svg`, `laser`/`focus_dot`, window-bound annotations (`bind_hwnd`), bidirectional ZMQ `resync`, and 1-step `verify`
- **Zero-Hop Local Reflexes &amp; Live Vision Co-Pilot:**
  - Added deterministic local reflexes (`FAST_LOCAL_REFLEX_ENABLED=true`) for volume, brightness, open/close apps (with unsaved-dialog awareness), lock/sleep/screenshot, canvas clear, and live vision toggle
  - Added **Live Vision Co-Pilot** (`LIVE_VISION_ENABLED=true`, `LIVE_VISION_TTL_SECONDS=90`, `VisionFrameBuffer`) locked strictly to the configured `FAST_BRAIN_MODEL` with no hardcoded provider override
- **Unified Mem0-Style Memory (`MemoryStore.py`):**
  - Replaced separate NetworkX graph and behavioral JSONL engines with atomic `Data/jarvis_memory/memories.jsonl` (`fact`/`preference`, `core`/`contextual`, `active`/`superseded`)
  - Implemented 2-stage Extract + Reconcile (`ADD`/`REINFORCE`/`REPLACE`/`NOOP`), router `intent_type` separation, two-tier Fast/Agentic injection, hybrid retrieval, and non-blocking caches
  - Added dedicated memory and TTS test suites (`tests/test_memory_system.py`, `tests/test_tts_system.py`)
- **Native Windows Launcher, Diagnostics &amp; Sleep/Wake Recovery:**
  - Added compiled icon-embedded `Data\bin\jarvis.exe` launcher (`launcher/JarvisLauncher.cs`), runtime console `WM_SETICON`, tray PNG priority, `Jarvis.lnk` Start Menu shortcut, and single-instance Win32 Named Mutex + instant wake event
  - Added **`jarvis --tray`**, **`jarvis startup --on | --off | --status`**, and **`jarvis doctor`** diagnostic suite
  - Added `JarvisPowerMonitor` (`WM_POWERBROADCAST`) sleep/wake recovery refreshing STT, TTS, MCP, Baileys, and Telegram after resume
  - Added DPI-aware `WH_MOUSE_LL` close-to-tray hook so clicking the console **X** hides to the system tray cleanly
- **Liquid Obsidian Overlay Suite &amp; TrueColor Terminal:**
  - Added Stage 2 `FastHudPill`, 60fps dirty-rect `ScreenActionOverlay` (Bezier cursor comet trails, optical scan curtain, obsidian keycap HUD), resident `TypingPopup` hosted inside `AgentPanel` (`TYPING_UPDATE` ZMQ + shared `IslandContainer`/`StatusOrb`), rebuilt 60fps optical-wave `SttPopup` with follow-up dock &amp; queue badge, warm `<30ms` `InputPopup --daemon`, `sound_fx.py`, and 24-bit TrueColor `terminalUi.py` boot matrix

### Changed

- **Dual-Brain &amp; Provider Upgrades:** Unified OpenAI-compatible provider engine, bumped `FAST_BRAIN_MAX_TOKENS` default to `3072`, `AGENT_MAX_STEPS` default to `200`, added `16384` max tokens/turn, scratchpad compaction, spill-to-disk, low-yield thrash guard, wall-clock stream timeout, HTTP `402` billing cooldown, tool audit logs, and modular domain prompt registry (`core/brain/prompts/` including `screen_canvas` and `ui_design`)
- **Unified GUI Automation (`GuiTools.py`):** Merged Fast + Agentic GUI pipelines onto UIA-first adaptive RapidOCR with Chromium UIA depth boost, browser webpage-body OCR, `sequence` combos (2–6 steps), `zoom_region`, `TEXT_ONLY_GUI` mode, `[SAFETY_BRAKE]`, capture exclusion, and overlay click-dodge
- **MCP Reliability:** Auto-creates/recreates `Data/mcp_servers.json`, resolves startup deadlocks, adds activity-aware startup timeouts (up to 300s), `-H`/`--cwd`/`--timeout`/`--call-timeout`/`--max-timeout` flags, zero-arg tool support, text-formatted MCP error detection, watchdog sync, and sleep/wake reconnect
- **Installer, Updater &amp; Uninstaller:** Portable admin-free user-scope Node.js install, `.env.example` key merge without overwriting values, dependency hash skipping, native launcher freshness refresh, `%LOCALAPPDATA%\Jarvis\Backups\` retention (latest 5), and cleanup of `Run\Jarvis` and `Jarvis.lnk`

### Fixed

- Prevented Qt re-entrant document crash when displaying local images and removed hardcoded image-generation TTS line
- Resolved FastBrain and AgenticBrain tool pipeline, clipboard, image view, and error propagation bugs
- Fixed emotion-tag completion, Agentic parallel memory drop, unsaved-close reporting, and JSON extraction repair edge cases
- Fixed tray console restoration reliably off the `pystray` thread

### Breaking &amp; Upgrade Notes (v2.0.0 → v3.0.0)

- Memory moved from `lifetime_graph.json` + `behavioral_patterns.jsonl` to `Data/jarvis_memory/memories.jsonl` (legacy `master_chat_history.json` auto-migrates)
- One shared `DEEPGRAM_API_KEY` now drives both Nova-3 STT and Flux TTS (with automatic Edge-TTS fallback when omitted)
- `update.ps1` backups moved to `%LOCALAPPDATA%\Jarvis\Backups\Update_<timestamp>\` (latest 5 auto-retained)
- Clicking the console **X** button hides JARVIS to the Windows system tray instead of exiting; use **Tray → Exit Jarvis** or `Ctrl+C` to shut down

## v2.0.0 — 2026-12-09 {#changelog-v2-0-0}

**3-mode Terminal UI, multi-process log isolation, live CLI &amp; Portal log viewers, and remote/silent execution fixes.**

### Added &amp; Changed

- **3-Mode Terminal UI &amp; Auto Error Bridge:** Default, `--verbose` / `-v`, and `--debug` modes with rate-limited logger-to-UI bridge, per-tool timings, HITL approval waits, and boot status
- **Unified Multi-Process Logging (`Data/logs/`):** Rotating `jarvis.log` and isolated subprocess logs (`portal.log`, `baileys.log`, `agent_panel.log`, `stt_popup.log`, `mobile_bridge.log`, `faulthandler.log`)
- **Live Log Viewers:** Added `jarvis logs` CLI viewer and lazy SSE **Live Logs** tab in Unified Portal (`:8000`)
- **Runtime Fixes:** Fixed Telegram `/silent` suppression, wired `stop_proactive_agent()` into shutdown, fixed Router Tier-2 failover on non-200 HTTP errors, and hardened `SubprocessManager`

## v1.0.2 — 2026-12-08 {#changelog-v1-0-2}

**Android Mobile Bridge overhaul: token auth, 15 structured Termux:API actions, resumable multi-GB transfers, and live proactive phone alerts.**

### Added &amp; Changed

- Token-authenticated LAN bridge (`X-Jarvis-Token` on `:8090`) and UDP `:8091` auto-discovery
- 15 structured Termux:API actions with mandatory HITL gates on `send_sms` and `make_call`
- Resumable background transfers (>50 MB) with HTTP `Range`, space checks, and Portal Cancel controls
- Live notification mirroring, OTP auto-clipboard, duplicate-app filtering, and battery/transfer alerts

## v1.0.1 — 2026-12-07 {#changelog-v1-0-1}

**Privacy-first Proactive Engine overhaul, direct Gmail IMAP/SMTP, and documentation upgrades.**

### Added &amp; Changed

- Privacy-first two-tier Scout routing (`ANNOUNCE_FULL` vs. `TEASE_AND_ASK`)
- RAM-only Pending Inbox Buffer (10 items, 20m TTL) with FastBrain reveal
- Real-time Telethon listener, structured Baileys JSON alerts, persistent Calendar reminder dedup, and Fernet-encrypted Gmail App Password auth
- Documentation light/dark toggle (`Shift+T`), print stylesheet, and Proactive Engine reference page

## v1.0 — 2026-11-01 {#changelog-v1-0}

**Initial public release.**

### Added

- Automated `install.ps1` / `uninstall.ps1`, dual-brain routing, live mid-execution correction, 5-tier memory &amp; hybrid RAG, MCP hot-reload, Android Termux bridge, Telegram remote bot, dual-engine wake word, STT/TTS pipeline, proactive listeners, 4 PyQt5 overlays, graceful shutdown, and Vision Set-of-Mark GUI automation

## Roadmap (unreleased) {#changelog-roadmap}

Planned direction beyond v3.0.0. No dates committed.

- Cross-platform agent loop support (macOS / Linux)
- Multi-user profile separation
- Experimental iOS bridge via Shortcuts
- Opt-in voice extensions

:::info icon=info
**Versioning policy.** JARVIS follows SemVer (`MAJOR.MINOR.PATCH`). Breaking changes in `.env` keys, storage schema, or CLI behavior increment MAJOR; new features increment MINOR; fixes increment PATCH.
:::