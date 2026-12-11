---
title: "Introduction"
description: "Overview of JARVIS OS Agent v2.0 — an open-source autonomous AI operating system for Windows with live mid-execution correction, 5-tier memory, privacy-first Proactive Engine, Android bridge, and 18,000+ MCP tools."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Beginner"
---
# Introduction {#introduction}

JARVIS is an open-source autonomous AI operating system for Windows. It reads codebases, sends emails, monitors incoming messages and reminders proactively without leaking private content aloud, controls your Android phone, remembers you across months, and re-plans mid-task when you interrupt. This documentation covers everything from installation to advanced configuration.

<div class="feature-grid">
          <div class="feature-tile">{{icon:sync}}<h4>Live Correction + ask_user</h4><p>Interrupt mid-run. Missing info? The agent pauses and asks.</p></div>
          <div class="feature-tile">{{icon:memory}}<h4>Lifelong Memory</h4><p>Five-tier memory with weighted graph + hybrid RAG.</p></div>
          <div class="feature-tile">{{icon:extension}}<h4>MCP Native</h4><p>18,000+ community servers via a single JSON entry.</p></div>
          <div class="feature-tile">{{icon:record_voice_over}}<h4>Dual-Engine Voice</h4><p>Azure on-device + Vosk fallback, zero cloud round-trip.</p></div>
          <div class="feature-tile">{{icon:developer_board}}<h4>4GB RAM</h4><p>Verified on a 2012 Intel i5-3210M laptop.</p></div>
          <div class="feature-tile">{{icon:phone_android}}<h4>Android Bridge</h4><p>Token-auth Termux:API bridge — contacts, SMS, calls, live OTPs, resumable multi-GB transfers.</p></div>
        </div>

## Who is this for? {#who-is-this-for}

JARVIS is built for developers and power users who want an AI that actually does things — not just chats. If you want to:

- Automate real work across your PC, phone, and communications
- Receive privacy-first background alerts for Gmail, WhatsApp, Telegram, Calendar, and Android phone SMS, missed calls, and notifications without leaking private content over speakers
- Run an AI agent on modest hardware (no GPU required)
- Extend capabilities without touching code (via MCP)
- Keep all memory and data on your own disk
- Use any OpenAI-compatible LLM, including local models

Then this is for you. If you need a polished IDE copilot, use Claude Code or Cursor.

:::info icon=info
**Windows-only.** JARVIS relies on Windows APIs for GUI automation, PC monitoring, and the Termux bridge. Mac/Linux support is on the roadmap.
:::

:::success icon=translate
**About the voice examples.** JARVIS responds in your language. Some voice commands and agent responses in these docs appear in **Hinglish** (Hindi + English) — that's because the developer is Indian and this is the language he actually uses daily. You can configure JARVIS to respond in any language you prefer.
:::
