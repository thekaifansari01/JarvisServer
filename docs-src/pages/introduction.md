---
title: "Introduction"
description: "Overview of JARVIS OS Agent v3.0 — an open-source autonomous AI operating system for Windows with dual-brain routing, Live Vision Co-Pilot, 60fps Screen Canvas, Deepgram Nova-3 STT + Flux TTS, unified Mem0-style memory, Android bridge, and hot-reload MCP tools."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Introduction {#introduction}

JARVIS is an open-source autonomous AI operating system for Windows. It controls desktop apps, draws interactive overlays directly on your screen, watches your screen live with vision, reads codebases, sends emails and messages, monitors incoming alerts proactively without leaking private content aloud, controls your Android phone, remembers durable facts and preferences across sessions, and re-plans mid-task when you interrupt. This documentation covers everything from setup to advanced configuration.

<div class="feature-grid">
  <div class="feature-tile">{{icon:sync}}<h4>Dual-Brain + Live Correction</h4><p>Instant local reflexes, FastBrain for quick actions, and a 200-step AgenticBrain you can interrupt mid-run.</p></div>
  <div class="feature-tile">{{icon:palette}}<h4>60fps Screen Canvas</h4><p>Click-through overlay for auto-layout diagrams, live timers, checklists, diff cards, images, and window-bound tutorials.</p></div>
  <div class="feature-tile">{{icon:record_voice_over}}<h4>Nova-3 STT + Flux TTS</h4><p>Streaming Deepgram Nova-3 Hinglish STT with Silero VAD and 48kHz Flux TTS with barge-in and Edge-TTS fallback.</p></div>
  <div class="feature-tile">{{icon:desktop_windows}}<h4>Unified GUI + Live Vision</h4><p>UIA-first adaptive RapidOCR automation with cursor glides, safety brakes, and a 90s Live Vision Co-Pilot.</p></div>
  <div class="feature-tile">{{icon:memory}}<h4>Unified Mem0-Style Memory</h4><p>Atomic fact and preference store with two-stage reconciliation, hybrid retrieval, and local CPU RAG.</p></div>
  <div class="feature-tile">{{icon:extension}}<h4>Hot-Reload MCP Native</h4><p>Connect external stdio, HTTP, and SSE MCP servers with live config reload and activity-aware timeouts.</p></div>
  <div class="feature-tile">{{icon:developer_board}}<h4>CPU-First, No GPU Needed</h4><p>Local embeddings, Silero ONNX VAD, and RapidOCR run on CPU via OpenAI-compatible or local LLMs.</p></div>
  <div class="feature-tile">{{icon:phone_android}}<h4>Android Bridge</h4><p>Token-auth Termux:API bridge for contacts, SMS, calls, live OTPs, and resumable file transfers.</p></div>
</div>

## Who is this for? {#who-is-this-for}

JARVIS is built for developers and power users who want an AI operating layer that executes real work — not just chats. If you want to:

- Automate real multi-step workflows across Windows desktop apps, files, code, phone, and messaging
- Annotate, diagram, and place live floating HUD widgets right over active apps with [Screen Canvas](/documentation/screen-canvas)
- Receive privacy-first background alerts for Gmail, WhatsApp, Telegram, Google Calendar, and paired Android phones without reading private content aloud
- Keep all memory, vectors, and sessions strictly on your own disk
- Run with any OpenAI-compatible LLM API (Groq, OpenRouter, Gemini, OpenAI) or local models via Ollama, LM Studio, or vLLM
- Extend capabilities cleanly via MCP without modifying core code

Then JARVIS is built for you. If you only need a managed IDE coding copilot, tools like Claude Code or Cursor are designed specifically for that.

:::info icon=info
**Windows-only.** JARVIS relies on Win32, UI Automation, DWM, and Windows process/power APIs for native launcher integration, GUI automation, capture-excluded overlays, sleep/wake recovery, and the Termux bridge. Mac and Linux support are not currently available.
:::

:::success icon=translate
**About the voice examples.** JARVIS understands and responds naturally in English, Hindi, and **Hinglish** (mixed Hindi + English) with built-in Devanagari, Gurmukhi, Gujarati, and Urdu normalization for voice input. You can speak or type in English, Hindi, or Hinglish interchangeably.
:::