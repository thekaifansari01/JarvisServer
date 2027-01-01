---
title: "Glossary"
description: "Every acronym, protocol, and internal term used in JARVIS OS Agent v3.0 docs defined plainly: AgenticBrain, FastBrain, Fast Chain, FastHudPill, HinglishNormalizer, Live Vision, MemoryStore, Nova-3, Flux TTS, Screen Canvas, Silero VAD, SVG 1.2 Tiny, and ZMQ."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Glossary {#glossary}

Every acronym, protocol, and internal term used across JARVIS OS Agent v3.0 — defined in plain language. Bookmark this page when you run into an unfamiliar term.

## A {#glossary-a}

| Term | Definition |
| --- | --- |
| **AgenticBrain** | The stateful, multi-step reasoning brain (`core/brain/Processor/AgenticBrain.py`). Handles engineering, messaging, GUI automation, Screen Canvas Studio, memory lookups, MCP, and Android actions — up to `AGENT_MAX_STEPS=200` steps per run with scratchpad compaction and spill-to-disk. |
| **AmbientNoiseTracker** | Rolling noise-floor estimator inside `core/voice/stt_engines.py` that pairs with Silero VAD hysteresis so background hum does not trigger false speech capture. |
| **AST / Syntax Check** | Abstract Syntax Tree and Python bytecode compilation via `py_compile`. Validates generated or edited `.py` files immediately after writing. |
| **Azure Custom Keyword** | Offline wake-word model file saved at `Data/model/azure/jarvis.table`. Runs locally on-device with no API key or network call after training. |

## B {#glossary-b}

| Term | Definition |
| --- | --- |
| **Baileys** | Open-source Node.js library implementing the WhatsApp Web protocol, run as a local subprocess (`tools/Messanger/whatsapp/BaileysServer`). |
| **BM25** | Best Match 25 — keyword-based ranking algorithm paired with vector search inside JARVIS's local hybrid RAG vault. |
| **BGE-small** | `BAAI/bge-small-en-v1.5` 384-dim embedding model running locally on CPU (~130 MB disk cache) for unified memory and RAG with zero embedding API cost. |

## D {#glossary-d}

| Term | Definition |
| --- | --- |
| **Deepgram Flux TTS** | Primary low-latency 48kHz streaming text-to-speech engine (`flux-vikram-hi` over `wss://api.deepgram.com/v2/speak`) sharing `DEEPGRAM_API_KEY`, with barge-in offset tracking, context pacing, and automatic Edge-TTS fallback. |
| **Deepgram Nova-3** | Primary streaming speech-to-text model (`nova-3`, `multi` language mode with `en,hi` hints and dynamic keyterm boosting) sharing `DEEPGRAM_API_KEY`. |
| **DPAPI / Fernet** | Local encryption mechanisms on Windows. Integration credentials inside `Data/SessionCookies/` (`token.enc`, `calendar_token.enc`, `telegram_bot_token.enc`) are Fernet AES-encrypted with your local `secret.key`. |

## F {#glossary-f}

| Term | Definition |
| --- | --- |
| **FastBrain** | Low-latency brain (`core/brain/Processor/FastBrain.py`, `FAST_BRAIN_MAX_TOKENS=3072`) handling quick chat, snippet search, prewarmed Fast GUI loops (up to 6 steps), lightweight `screen_draw`, proactive reveals, and Live Vision Q&amp;A. |
| **Fast Chain** | Thread-safe FIFO queue inside `CommandHandler.py` (up to 8 commands) that buffers follow-up commands issued while FastBrain is busy and merges their final output cleanly. |
| **FastHudPill** | Compact `48px` Stage 2 Liquid Obsidian HUD (`core/ui/AgentPanel/widgets/FastHudPill.py`) dedicated to FastBrain quick replies and tool statuses, keeping `TypingPopup` reserved for AgenticBrain answers. |

## H {#glossary-h}

| Term | Definition |
| --- | --- |
| **HinglishNormalizer** | Indic script normalizer inside `core/voice/stt_engines.py` that transliterates Devanagari, Gurmukhi, Gujarati, and Urdu STT output into Roman Hinglish (`STT_NORMALIZE_DEVANAGARI=true`) and repairs common phonetic mismatches. |
| **HITL** | Human-In-The-Loop. Safety gates that pause outgoing Email, WhatsApp, Telegram, Phone SMS, and Phone Calls behind ZMQ Agent Panel confirmation cards (300s expiry), and halt risky GUI clicks behind `[SAFETY_BRAKE]` + `ask_user`. |

## J {#glossary-j}

| Term | Definition |
| --- | --- |
| **JSONL** | JSON Lines — newline-delimited JSON storage used by `memories.jsonl`, `master_chat_history.jsonl`, `daily_summaries.jsonl`, and `extraction_retry_queue.jsonl`. |

## K {#glossary-k}

| Term | Definition |
| --- | --- |
| **KWS** | Keyword Spotting — detecting a wake word in an audio stream. Vosk provides the local KWS fallback when `Data/model/azure/jarvis.table` is absent. |

## L {#glossary-l}

| Term | Definition |
| --- | --- |
| **Live Vision Co-Pilot** | Optional screen Q&amp;A mode (`LIVE_VISION_ENABLED=true`, `LIVE_VISION_TTL_SECONDS=90`) backed by `VisionFrameBuffer`. Locked strictly to your configured `FAST_BRAIN_MODEL` with no hardcoded provider override. |
| **Local Reflex** | Zero-LLM deterministic command execution inside `Processor.py` (`FAST_LOCAL_REFLEX_ENABLED=true`) for volume, brightness, open/close apps, lock/sleep/screenshot, canvas clear, and live vision toggle. |
| **LTM / MemoryStore** | Long-term persistent memory. In v3.0, the legacy dual graph and behavioral files are unified into `MemoryStore.py` (`Data/jarvis_memory/memories.jsonl`), a Mem0-style atomic `fact` / `preference` store with two-stage reconciliation. |

## M {#glossary-m}

| Term | Definition |
| --- | --- |
| **MCP** | Model Context Protocol — open standard connecting external `stdio`, streamable HTTP, and SSE tool servers via auto-created `Data/mcp_servers.json` and live 2-second hot-reload (`mcp__<server>__<tool>`). |
| **Mem0-Style Reconciliation** | Two-stage memory write pipeline in `Memory.py`: Stage A extracts atomic facts/preferences, vector+entity search retrieves top existing candidates, and Stage B decides `ADD`, `REINFORCE`, `REPLACE`, or `NOOP`. |

## P {#glossary-p}

| Term | Definition |
| --- | --- |
| **Pending Inbox Buffer** | RAM-only queue (up to 10 items, 20-minute TTL) inside `Memory.py` holding incoming proactive messages, contact details, and saved attachment paths until you confirm reveal or request a reply. |
| **Proactive Scout** | Background evaluator (`PROACTIVE_MODEL`) applying four privacy-tiered decisions (`IGNORE`, `ANNOUNCE_FULL`, `SYSTEM_ALERT`, `TEASE_AND_ASK`) so private message bodies and OTPs stay silent until requested. |

## R {#glossary-r}

| Term | Definition |
| --- | --- |
| **RAG** | Retrieval-Augmented Generation — local document search combining BM25 keyword matching with ChromaDB vector similarity over folders added in the Unified Portal. |
| **RRF** | Reciprocal Rank Fusion — ranking algorithm that blends BM25 and vector hits into a single unified score list. |

## S {#glossary-s}

| Term | Definition |
| --- | --- |
| **ScreenActionOverlay** | Full-screen 60fps dirty-rect PyQt5 overlay (`core/ui/AgentPanel/widgets/ScreenActionOverlay.py`) visualizing GUI actions with Bezier cursor comet trails, optical scan curtains, obsidian keycap HUDs, and safety-brake reticles. |
| **Screen Canvas** | Dual-brain 60fps click-through overlay (`JarvisScreenCanvas`) driven by `screen_draw` (FastBrain) and `screen_canvas` (AgenticBrain) for auto-layout diagrams, live widgets, code/diff cards, transparent PNG visuals, SVG 1.2 Tiny markup, and window-bound UI tutorials. |
| **Set-of-Mark (SOM)** | Grounding technique numbering interactive screen controls via unified UIA-first adaptive RapidOCR (`GuiTools.py`), paired with mandatory `expected_text` verification and `TEXT_ONLY_GUI` fallback. |
| **Silero VAD** | Neural CPU Voice Activity Detection model (`Data/model/vad/silero_vad.onnx`, supports v5/v4) with hysteresis start/end/follow-up/wake thresholds and automatic WebRTC VAD fallback. |
| **SVG 1.2 Tiny** | Vector subset supported by Qt `QSvgRenderer` inside Screen Canvas — requires inline attributes, `#RRGGBB` hex colors, explicit `<polygon>` arrowheads, and forbids `<style>`, `<marker>`, `<filter>`, and `rgba()`. |

## T {#glossary-t}

| Term | Definition |
| --- | --- |
| **TTL** | Time-To-Live — automatic expiry timers used for Live Vision (`90s`), ephemeral artifacts (`600s`), pending confirmations (`90s`), HITL cards (`300s`), Pending Inbox Buffer (`20 min`), and optional Screen Canvas items. |

## V {#glossary-v}

| Term | Definition |
| --- | --- |
| **VAD** | Voice Activity Detection — separates speech from silence and room noise using `SileroVadOnnx` (`AmbientNoiseTracker` hysteresis) with WebRTC VAD fallback. |
| **Vosk** | Offline speech-recognition toolkit used automatically as the fallback wake-word KWS engine when no Azure `.table` file exists. |

## W {#glossary-w}

| Term | Definition |
| --- | --- |
| **WM_POWERBROADCAST** | Windows power-event message handled by the hidden `JarvisPowerMonitor` window in `main.py` to recover STT, TTS, MCP, Baileys, and Telegram after system sleep/wake. |

## Z {#glossary-z}

| Term | Definition |
| --- | --- |
| **ZMQ (ZeroMQ)** | High-performance TCP messaging layer (ports `5555`–`5557`) transporting live status updates, HITL confirmation requests/replies, `TYPING_UPDATE` events, and `SCREEN_CANVAS` payloads between the agent loop and overlays. |