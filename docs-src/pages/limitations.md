---
title: "Known Limitations"
description: "Honest disclosure of JARVIS OS Agent v3.0 limitations: Windows-only OS APIs, CPU-only tradeoffs, Live Vision model requirements, SVG 1.2 Tiny rules, security boundaries, and roadmap."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Known Limitations {#limitations}

JARVIS is built to automate real work on Windows, not promise magic. This page documents **exact current limits** so you know what fits your setup before installing.

:::warning icon=warning
**Honest expectations.** Platform constraints, hardware tradeoffs, and security boundaries are kept right here instead of buried in footnotes.
:::

## Platform support {#limitations-platform}

| Capability | Windows 10/11 (x64) | macOS | Linux |
| --- | --- | --- | --- |
| Native launcher, Mutex wake &amp; sleep recovery | Supported | Not supported | Not supported |
| PowerShell installer, updater, uninstaller &amp; `startup` | Supported | Not supported | Not supported |
| GUI automation &amp; capture-excluded overlays | Supported | Not supported | Not supported |
| Voice pipeline (wake word, Silero VAD, Flux PCM) | Supported | Not tested / unsupported | Not tested / unsupported |
| Android Mobile Bridge (Termux:API) | Supported | Partial (no Windows path rules) | Partial (no Windows path rules) |
| MCP server integration | Supported | Partial | Partial |

**Why Windows-only?** Core features rely directly on Win32 window handles, UI Automation, DWM capture exclusion, `WM_MOUSE_LL` close-to-tray hooks, `WM_POWERBROADCAST` power events, and Windows `.NET csc.exe` launcher compilation.

## Performance &amp; hardware tradeoffs {#limitations-performance}

- **Local LLMs on CPU are slow.** Small local models running CPU-only take far longer per step than fast cloud APIs (Groq, OpenRouter, Gemini). Use cloud providers for responsive voice loops unless you need offline operation.
- **Cold-start model loading.** Initializing local `BAAI/bge-small-en-v1.5` embeddings, Silero ONNX VAD, and RapidOCR adds noticeable CPU work at startup before background tasks settle.
- **Heavy agentic tasks use CPU.** Long multi-step loops and RapidOCR browser scans increase CPU load, especially on older 4 GB RAM laptops.
- **60fps overlays depend on graphics capability.** `ScreenCanvasOverlay`, `ScreenActionOverlay`, and `SttPopup` target 60fps, but older integrated GPUs can drop frame rates under heavy load.

## What JARVIS does *not* do {#limitations-capabilities}

- **No multi-user support.** Single user, single machine — no shared profiles or team permissions.
- **No browser-based command chat UI.** The Unified Portal (`http://127.0.0.1:8000`) manages Knowledge Indexer, Mobile Bridge, and Live Logs only; commands run via voice, `Ctrl+Shift+Space`, `Ctrl+Shift+J`, or Telegram Remote Bot.
- **No silent background auto-updates.** Upgrades are user-triggered via `jarvis update` (or `update.ps1`), saving snapshots inside `%LOCALAPPDATA%\Jarvis\Backups\`.
- **No enterprise SLA.** Solo open-source project supported best-effort through GitHub Issues.
- **No continuous video stream processing.** Live Vision Co-Pilot evaluates frame snapshots via `VisionFrameBuffer`, not continuous high-FPS video streams.
- **Live Vision requires a vision-capable `FAST_BRAIN_MODEL`.** Because v3.0 locks Live Vision directly to your configured `FAST_BRAIN_MODEL` with no hardcoded provider override, text-only models cannot answer visual screen questions or run `screen_canvas(action="verify")`.
- **Qt SVG 1.2 Tiny subset on Screen Canvas.** Inline SVGs containing `<style>`, `<marker>`, `<filter>`, `<clipPath>`, or `rgba()` are rejected or render blank — dense charts and ER/UML diagrams rely on Python-rendered transparent PNGs (`type="image"`).
- **No native mobile app or iOS bridge.** Android requires Termux and Termux:API from **F-Droid**; iOS is unsupported.
- **Offline fallback removes word-level highlight sync.** Skipping `DEEPGRAM_API_KEY` disables STT and switches TTS to Edge-TTS (`hi-IN-MadhurNeural`), which does not emit word-sync timestamps.

## Security &amp; privacy boundaries {#limitations-security}

:::danger icon=security
**JARVIS executes under your Windows user permissions — it is not sandboxed.** Outgoing Email, WhatsApp, Telegram, Phone SMS, and Phone Calls pause behind unbypassable ZMQ HITL cards; high-stakes GUI clicks pause behind `[SAFETY_BRAKE]` + `ask_user`; `file_operations` omits file deletion; and terminal/Python tools block known destructive patterns. However, non-lethal local shell commands execute directly without a confirmation card.
:::

- **Plaintext `.env` and memory files.** API keys live in `.env` and conversation/memory records (`memories.jsonl`, `master_chat_history.jsonl`) live as plaintext JSONL inside `Data/jarvis_memory/`. Use Windows BitLocker / full-disk encryption if storing sensitive data. Integration tokens inside `Data/SessionCookies/` are Fernet AES-encrypted with your local `secret.key`.
- **Cloud API data flow.** Configured LLM providers, Tavily search, and Deepgram STT/TTS receive the text or audio needed to serve your request. Point all six core LLM groups to Ollama, LM Studio, or vLLM and leave `DEEPGRAM_API_KEY` blank to keep processing local.

## Planned for future versions {#limitations-future}

- Cross-platform agent loop support beyond Windows
- Experimental iOS integration
- Multi-user profile separation
- Optional community tool packaging improvements
- Opt-in local/custom voice extensions

## What will *never* happen {#limitations-never}

- **Closed-source community release.** Remains open-source under GPLv3.
- **Hidden telemetry.** No analytics, crash uploads, or background phone-home tracking.
- **Mandatory hosted cloud service.** Designed to run directly on your machine.
- **Bypassing HITL gates.** Outgoing messages, SMS, calls, and destructive guardrails will always require explicit consent.