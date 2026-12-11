---
title: "Changelog"
description: "JARVIS OS Agent release history following Keep a Changelog and Semantic Versioning — covering v2.0.0 structured Android bridge, multi-process logging, Hybrid UIA + RapidOCR grounding, and v1.0.0 public release."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Beginner"
---
# Changelog {#changelog}

Every notable change to JARVIS. Follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) conventions and [Semantic Versioning](https://semver.org/).

## v2.0.0 — 2026-12-09 {#changelog-v2-0-0}

**3-mode Terminal UI, multi-process log isolation, live CLI & Portal log viewers, and remote/silent execution fixes.**

### Added & Changed

- **3-Mode Terminal UI & Auto Error Bridge:** Added default, `--verbose` / `-v`, and fixed `--debug` startup modes with a rate-limited logger-to-UI bridge, per-tool parallel durations + 1-line error reasons, ZMQ HITL approval wait/decision indicators, and Voice/Proactive boot status
- **Unified Multi-Process Logging (`Data/logs/`):** Moved core logs to rotating `Data/logs/jarvis.log` (5 MB × 3 backups) with `[module]` tags and routed subprocess output to isolated files (`portal.log`, `baileys.log`, `agent_panel.log`, `stt_popup.log`, `mobile_bridge.log`, `faulthandler.log`) instead of `DEVNULL`
- **Live CLI & Unified Portal Log Viewers:** Added `jarvis logs` (`--follow`, `--errors`, `--warnings`, `--level`, `--source`, `--grep`, `-n`) and a lazy SSE **Live Logs** tab inside the Unified Portal (`:8000`)
- **Runtime & Shutdown Fixes:** Fixed Telegram `/silent` voice suppression and Agentic remote updates, wired `stop_proactive_agent()` into graceful shutdown, fixed Router Tier-2 fallback on non-200 HTTP responses, and hardened `SubprocessManager` with thread-safe handle pruning

## v1.0.2 — 2026-12-08 {#changelog-v1-0-2}

**Android Mobile Bridge overhaul: token auth, 15 structured Termux:API actions, resumable multi-GB transfers, and live proactive phone alerts.**

### Added & Changed

- **Token-Authenticated Bridge & UDP Auto-Discovery:** Auto-generated `X-Jarvis-Token` protects all LAN HTTP/WebSocket traffic on port `8090`, paired with UDP `8091` auto-discovery so phones automatically reconnect after DHCP IP changes
- **15 Structured Mobile Actions & HITL Guardrails:** Added local-filtered `search_contacts`, `read_sms`, `send_sms`, `call_logs`, `make_call`, `get_notifications`, `dismiss_notification`, `set_wallpaper`, `open_on_phone`, loud `find_phone`, fast network `location`, `device_status`, `record_audio`, `dialog_prompt`, and `raw_command` — with mandatory Agent Panel confirmation on outgoing SMS and calls
- **Resumable Multi-GB Background Transfers:** Files over 50 MB run asynchronously without blocking AgenticBrain, featuring HTTP `Range` resume, inactivity stall timeouts, pre-transfer free-space verification, and Portal Cancel controls
- **Live Phone Notifications & Proactive Sentinel Link:** Real-time notification mirroring with 1-click OTP copy/dismiss, toggleable context-aware OTP auto-clipboard, duplicate-app filtering, battery milestones, and live command activity streaming in the Unified Portal

## v1.0.1 — 2026-12-07 {#changelog-v1-0-1}

**Privacy-first Proactive Engine overhaul, direct Gmail IMAP/SMTP, and documentation upgrades.**

### Added & Changed

- **Privacy-first Proactive Engine:** Two-tier Scout routing — full voice announcements for Calendar Reminders (`ANNOUNCE_FULL`) and 1-line sender-only teasers (`TEASE_AND_ASK`) for all incoming Gmail, WhatsApp, Telegram messages, OTPs, and bank alerts
- **Pending Proactive Inbox Buffer & Instant Reveal:** RAM-only 10-item buffer (20-minute TTL) paired with tool-free sub-second FastBrain reveals, instant declines, delayed reveals, and direct Agentic reply handoffs
- **Listener Reliability Overhaul:** Native real-time Telethon `events.NewMessage` listener, structured Baileys JSON alerts with message-ID deduplication and ghost-event filtering, persistent `announced_reminders.json` state, and unread preservation on Gmail IMAP
- **Direct Gmail IMAP/SMTP Authentication:** Replaced OAuth token friction with locally Fernet-encrypted 16-character Google App Password credentials
- **Documentation Portal:** Shipped light/dark theme toggle (`Shift+T`), dedicated print stylesheet for PDF export, and the full Proactive Engine reference page

## v1.0 — 2026-11-01 {#changelog-v1-0}

**Initial public release.**

### Added

- One-command PowerShell installer (`install.ps1`) — auto-installs Git, Python, and Node.js via winget, sets up the virtual environment with CPU-optimized PyTorch, installs the WhatsApp Baileys bridge, and interactively prompts for API keys
- One-command PowerShell uninstaller (`uninstall.ps1`) — stops services, cleans registry and PATH, removes the global CLI, and deletes folders, with automatic Desktop backup prompt for `.env`, memory graph, and MCP config
- Dual-brain routing (FastBrain + AgenticBrain)
- Live mid-execution correction
- 5-tier memory (Episodic, Semantic, RAG, Ephemeral, Behavioral)
- Hybrid RAG with BM25 + vector + RRF
- MCP integration with hot-reload (18,000+ servers)
- Android bridge via Termux + WebSocket
- Telegram bot for remote PC control
- Dual-engine wake word (Azure + Vosk)
- Deepgram Nova-2 STT with LTM vocabulary cache
- Sarvam + Edge TTS streaming pipeline
- Proactive HITL (Email, WhatsApp, Telegram, Calendar listeners)
- Four premium UIs: Agent Panel, Typing Popup, STT Popup, Input Popup
- 14-step graceful shutdown with 2.6s parallel teardown
- Vision-based GUI automation with Set-of-Mark
- PC system monitoring with proactive alerts
- Documentation portal with multi-view router

### Known issues

- Windows-only (macOS/Linux not yet supported)
- Local LLM inference slow on 4 GB RAM hardware
- Video input analysis limited to per-frame extraction

## Roadmap (unreleased) {#changelog-roadmap}

Planned features for v2.1 and beyond. No dates committed.

- Progressive Web App (offline docs)
- Multi-user profiles
- macOS/Linux partial support (agent loop only)
- Native iOS bridge via Shortcuts
- Voice cloning for TTS (opt-in)
- Plugin marketplace

:::info icon=info
**Versioning policy.** JARVIS follows semver: `MAJOR.MINOR.PATCH`. Breaking changes in `.env` schema, config formats, or CLI flags increment MAJOR. New features increment MINOR. Bug fixes increment PATCH.
:::
