---
title: "Known Limitations"
description: "Honest disclosure of JARVIS limitations: Windows-only platform support, low-end hardware tradeoffs, what it does not do, security and privacy boundaries, planned features, and what will never happen."
updated: "2026-12-10"
published: "2026-11-01"
proficiency: "Beginner"
---
# Known Limitations {#limitations}

JARVIS is not a magic bullet. This page documents **exactly what it cannot do** — so you can decide whether it fits your workflow before installing.

:::warning icon=warning
**Honest disclosure.** Most AI projects hide their limits in a fine-print FAQ. We put them on a dedicated page because we'd rather you choose JARVIS with accurate expectations than be disappointed after setup.
:::

## Platform support {#limitations-platform}

| Capability | Windows 10/11 | macOS | Linux |
| --- | --- | --- | --- |
| Core agent loop | ✅ | ❌ | ❌ |
| GUI automation | ✅ | ❌ | ❌ |
| PC system monitor | ✅ | ❌ | ❌ |
| Android bridge | ✅ | ⚠️ Partial | ⚠️ Partial |
| Voice pipeline | ✅ | ❌ | ❌ |
| MCP integration | ✅ | ⚠️ Partial | ⚠️ Partial |

**Why Windows-only?** GUI automation relies on `pywin32`, `comtypes`, and Windows UI Automation APIs. The Termux bridge assumes Windows path semantics. Cross-platform support is on the roadmap but not scheduled.

## Performance on low-end hardware {#limitations-performance}

JARVIS runs on a 4 GB RAM / Intel i5-3210M laptop, but with these tradeoffs:

- **Local LLMs are slow.** A 7B model on CPU-only inference runs at ~2 tokens/sec — 30-60 seconds for a short response. Recommended: use cloud providers (Groq, Regolo, OpenRouter) unless you're 100% offline.
- **Embedding model load ~14s.** The first cold start after reboot is noticeably slower than subsequent starts.
- **Deep-planner tasks dominate CPU.** Multi-step agentic reasoning for 8+ minutes pegs one CPU core at 100% on the 2012 laptop.
- **Qt overlays animate at 60fps only on capable GPUs.** On integrated graphics, panel animations drop to 30fps during heavy load.

## What JARVIS does *not* do {#limitations-capabilities}

- **No multi-user support.** JARVIS is single-user, single-machine. No shared memory, no team features.
- **No web UI for commands.** You must use voice, hotkey, or Telegram bot. No browser-based agent interface.
- **No silent background auto-updates.** Upgrades are intentionally user-triggered via `jarvis update` (with automatic Desktop backup and one-command rollback).
- **No enterprise support.** Solo developer, no SLAs, no paid support tiers. Best-effort community support via GitHub issues.
- **No real-time collaboration.** Not a Google Docs for AI — one user, one agent, one machine.
- **No video input analysis.** Images and screenshots only. Video frames are extracted one-by-one via ffmpeg but the tool is not optimized for video.
- **No native mobile app.** Android control requires Termux from F-Droid. iOS is not supported at all.

## Security & privacy boundaries {#limitations-security}

:::danger icon=security
**JARVIS runs with your Windows user permissions.** It is not a container sandbox. ZMQ HITL confirmation cards strictly gate all 5 outgoing communication actions (Email, WhatsApp, Telegram, Phone SMS, Phone Calls), `file_operations` does not expose file deletion, and `execute_terminal_command` + `run_python_code` enforce built-in destructive-command and unsafe-Python auto-blockers — but non-lethal local terminal commands execute directly without a confirmation card.

Recommendation: review `execute_terminal_command` and `run_python_code` safety rules in `tools/Terminal/terminalTool.py` before enabling on a machine with sensitive credentials.
:::

- **API keys stored in `.env`** are plaintext unless you encrypt them yourself. Telegram bot tokens use AES encryption.
- **Conversation history is plaintext JSONL** in `Data/jarvis_memory/`. Encrypt the disk if you handle sensitive data.
- **Cloud LLM calls send your prompts** to Groq/OpenRouter/Gemini. Use local models for zero-knowledge privacy.

## Planned for future versions {#limitations-future}

- macOS/Linux partial support (agent loop only — no GUI automation)
- Native iOS bridge via Shortcuts (experimental)
- Multi-user profiles (personal + work memory separation)
- Plugin marketplace for community tools
- Voice cloning for TTS (opt-in, off by default)

## What will *never* happen {#limitations-never}

- **Closed-source release.** GPLv3 forever. The CLA allows commercial licensing but the community version stays free.
- **Telemetry.** No usage analytics, no crash reporting to servers, no "phone home" checks.
- **Cloud-hosted version.** JARVIS is designed to run on *your* hardware. No SaaS.
- **Removal of HITL gates.** Irreversible actions will always require explicit consent — no "trust mode" that bypasses them.
