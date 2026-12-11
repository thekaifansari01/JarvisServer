---
title: "Glossary"
description: "Every acronym, protocol, and internal term used in JARVIS documentation defined in plain language: AgenticBrain, BM25, DPAPI, FastBrain, HITL, LTM, MCP, RAG, RRF, SOM, TTL, VAD, Vosk, ZMQ, and more."
updated: "2026-12-10"
published: "2026-11-01"
proficiency: "Beginner"
---
# Glossary {#glossary}

Every acronym, protocol, and internal term JARVIS uses — defined in plain language. Bookmark this page when you encounter an unfamiliar term.

## A {#glossary-a}

| Term | Definition |
| --- | --- |
| **AgenticBrain** | The stateful, multi-step reasoning brain. Handles complex engineering, communications, memory retrieval, and vision — up to 50 tool-using steps per run. Contrasts with FastBrain. |
| **AST / Syntax Check** | Abstract Syntax Tree and Python bytecode compilation. JARVIS validates every generated or edited `.py` file via `py_compile` immediately after writing to catch syntax errors before execution. |
| **AsyncExitStack** | Python's async context manager stack. JARVIS uses it to isolate MCP client task lifecycles and prevent cross-task cancellation bugs. |
| **Azure Custom Keyword** | A wake-word model trained on Azure Speech Studio. Runs fully on-device after one-time training, achieving 97%+ accuracy. Fallback is Vosk. |

## B {#glossary-b}

| Term | Definition |
| --- | --- |
| **Baileys** | An open-source Node.js library that implements the WhatsApp Web protocol. JARVIS runs it as a subprocess for WhatsApp integration. |
| **BM25** | Best Match 25 — a keyword-based ranking algorithm used in hybrid RAG. Fast, deterministic, complements vector search. |
| **BGE-small** | BAAI's 33M-parameter embedding model used for local memory and RAG. Runs on CPU, ~130 MB on disk, zero cloud calls. |

## D {#glossary-d}

| Term | Definition |
| --- | --- |
| **DPAPI** | Windows Data Protection API. JARVIS uses it (via the `pywin32` library) to decrypt stored browser credentials during system-audit tasks. |
| **Deepgram Nova-2** | A cloud speech-to-text model. Used for transcribing voice commands after wake word detection. |

## F {#glossary-f}

| Term | Definition |
| --- | --- |
| **FastBrain** | The stateless, low-latency brain. Handles short commands, app toggles, and casual chat in under 2 seconds. No memory mid-run, no multi-step planning. |

## H {#glossary-h}

| Term | Definition |
| --- | --- |
| **HITL** | Human-In-The-Loop. A safety mechanism where JARVIS pauses before irreversible outgoing communications (Email, WhatsApp, Telegram, Phone SMS, and Phone Calls) and asks for explicit confirmation via the Agent Panel with a 300-second timeout. Enforced at the ZMQ layer, not just in the prompt. |

## J {#glossary-j}

| Term | Definition |
| --- | --- |
| **JSONL** | JSON Lines — a file format where each line is a valid JSON object. Used by JARVIS for rolling history and behavioral patterns. |

## K {#glossary-k}

| Term | Definition |
| --- | --- |
| **KWS** | Keyword Spotting. The process of detecting a specific wake word in an audio stream. Vosk's KWS engine is the fallback when Azure is unavailable. |

## L {#glossary-l}

| Term | Definition |
| --- | --- |
| **LTM** | Long-Term Memory. JARVIS's weighted semantic graph — stores facts, people, contacts, and relationships with temporal decay. |

## M {#glossary-m}

| Term | Definition |
| --- | --- |
| **MCP** | Model Context Protocol. Anthropic's open standard for connecting AI applications to external tools. JARVIS plugs into 18,000+ MCP servers via JSON config. |

## P {#glossary-p}

| Term | Definition |
| --- | --- |
| **Pending Inbox Buffer** | A RAM-only 10-item queue (20-minute TTL) inside `Memory.py` that holds full incoming proactive messages, sender contacts, and saved attachment paths until you ask FastBrain to reveal them or tell AgenticBrain to reply. |
| **Proactive Scout** | The lightweight background evaluator (`Proactive/proactive_agent.py`) that filters spam, announces Calendar Reminders in full, and speaks 1-line privacy-safe teasers for incoming Gmail, WhatsApp, Telegram, OTP, and bank alerts. |

## R {#glossary-r}

| Term | Definition |
| --- | --- |
| **RAG** | Retrieval-Augmented Generation. JARVIS's hybrid RAG combines BM25 keyword search with vector similarity over your indexed documents. |
| **RRF** | Reciprocal Rank Fusion. A score-merging algorithm that blends BM25 and vector results into a single ranked list for hybrid RAG retrieval. |

## S {#glossary-s}

| Term | Definition |
| --- | --- |
| **Sarvam** | An Indian TTS provider used for low-latency English + Hinglish text-to-speech. Falls back to Edge TTS if the API key is missing. |
| **Set-of-Mark (SOM)** | A GUI grounding technique where interactive screen elements are overlaid with numbered ID badges. JARVIS builds SOM overlays using Hybrid Windows UI Automation (UIA) and RapidOCR (ONNX Runtime) with mandatory `expected_text` verification. |

## T {#glossary-t}

| Term | Definition |
| --- | --- |
| **TTL** | Time-To-Live. JARVIS uses TTLs to auto-expire ephemeral state such as screenshots (10 min), Pending Inbox Buffer items (20 min), HITL confirmations (300 sec), and session artifacts. |

## V {#glossary-v}

| Term | Definition |
| --- | --- |
| **VAD** | Voice Activity Detection. JARVIS uses dual WebRTC VAD gates to distinguish real voice from background noise before triggering the wake-word pipeline. |
| **Vosk** | An offline speech-recognition toolkit. Used as the fallback wake-word engine when Azure Custom Keyword is unavailable. |

## Z {#glossary-z}

| Term | Definition |
| --- | --- |
| **ZMQ (ZeroMQ)** | A high-performance messaging library. JARVIS uses ZMQ TCP sockets (ports 5555–5557) to stream live status updates from the agent loop to the Agent Panel. |
