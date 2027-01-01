---
title: "Frequently Asked Questions"
description: "Common JARVIS OS Agent v3.0 questions answered: cost, hardware, voice & Deepgram key, Edge-TTS fallback, unified Mem0-style memory, Live Vision, Screen Canvas, LLM support, MCP hot-reload, tray behavior, proactive privacy, and uninstalling."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Frequently Asked Questions {#faq}

Short answers to the most common questions about JARVIS OS Agent v3.0.

<details class="faq">
  <summary>Is it really free?{{icon:add}}</summary>
  <div class="faq-body">Yes — JARVIS is open-source under GPLv3 with no subscription, feature gates, or telemetry. You can run it with free-tier OpenAI-compatible APIs or fully local LLMs (Ollama, LM Studio, vLLM).</div>
</details>

<details class="faq">
  <summary>Does it work on Mac or Linux?{{icon:add}}</summary>
  <div class="faq-body">Currently Windows 10/11 (x64) only. The native launcher, close-to-tray hook, Win32 Mutex wake, sleep/wake recovery, UI Automation GUI engine, and capture-excluded overlays depend on Windows APIs.</div>
</details>

<details class="faq">
  <summary>Is my data safe?{{icon:add}}</summary>
  <div class="faq-body">Credentials are Fernet AES-encrypted inside <code>Data/SessionCookies/</code> using your local <code>secret.key</code>. Memories (<code>memories.jsonl</code>), chat history, and local RAG indexes stay on your disk. Outgoing Email, WhatsApp, Telegram, SMS, and phone calls are enforced behind ZMQ HITL approval cards. Only configured cloud LLM/voice API calls leave your PC — or point all six LLM groups to a local server to stay offline.</div>
</details>

<details class="faq">
  <summary>What hardware do I need?{{icon:add}}</summary>
  <div class="faq-body">No dedicated GPU is required. CPU-optimized PyTorch, local embeddings (<code>BAAI/bge-small-en-v1.5</code>), Silero ONNX VAD, and RapidOCR run on CPU. More RAM gives snappier boot times and multitasking; baseline development hardware is an Intel i5-3210M with 4 GB RAM.</div>
</details>

<details class="faq">
  <summary>Do I need separate API keys for STT and TTS?{{icon:add}}</summary>
  <div class="faq-body">No. In v3.0, one <code>DEEPGRAM_API_KEY</code> powers both <strong>Deepgram Nova-3 streaming STT</strong> (multilingual Hinglish) and <strong>Deepgram Flux 48kHz streaming TTS</strong>. If you skip Deepgram, STT is disabled and TTS automatically falls back to zero-key <strong>Edge-TTS</strong> (<code>hi-IN-MadhurNeural</code>). Wake word detection stays offline on-device (Azure <code>.table</code> or Vosk fallback).</div>
</details>

<details class="faq">
  <summary>Does memory or RAG require an embedding API key?{{icon:add}}</summary>
  <div class="faq-body">No. Both the unified Mem0-style atomic memory store (<code>memories.jsonl</code>) and the local hybrid RAG vault use <code>BAAI/bge-small-en-v1.5</code> (384-dim) running locally on CPU with zero embedding API cost.</div>
</details>

<details class="faq">
  <summary>Which LLMs does JARVIS support?{{icon:add}}</summary>
  <div class="faq-body">Any OpenAI-compatible endpoint — Groq, OpenRouter, Regolo, Gemini's OpenAI-compatible route, OpenAI, Ollama, LM Studio, or vLLM. Configure <code>PRIMARY_*</code> and <code>FALLBACK_*</code> for automatic failover, including HTTP <code>402</code> billing cooldown handling. For <strong>Live Vision Co-Pilot</strong>, set a vision-capable <code>FAST_BRAIN_MODEL</code> (Live Vision uses it directly without overriding).</div>
</details>

<details class="faq">
  <summary>What is Screen Canvas?{{icon:add}}</summary>
  <div class="faq-body">Screen Canvas is a new 60fps PyQt5 click-through overlay introduced in v3.0 that lets JARVIS draw auto-layout diagrams, live ticking timers, checklists, rolling scoreboards, code/diff cards, transparent PNG charts, SVG 1.2 Tiny graphics, and window-bound UI tutorial highlights right over active apps. See <a href="/documentation/screen-canvas">Screen Canvas</a>.</div>
</details>

<details class="faq">
  <summary>Why does clicking the console X button keep JARVIS running?{{icon:add}}</summary>
  <div class="faq-body">v3.0 intercepts the close button to hide JARVIS silently into the Windows system tray so voice hotkeys and proactive alerts remain active. Right-click the tray icon and choose <strong>Exit Jarvis</strong> (or press <code>Ctrl+C</code> inside the console) to shut down cleanly.</div>
</details>

<details class="faq">
  <summary>Can I add tools without editing source code?{{icon:add}}</summary>
  <div class="faq-body">Yes — via MCP. Run <code>jarvis mcp add</code> or edit <code>Data/mcp_servers.json</code>. Changes hot-reload live within ~2 seconds as <code>mcp__&lt;server&gt;__&lt;tool&gt;</code> with zero restarts. See <a href="/documentation/mcp">MCP Integration</a>.</div>
</details>

<details class="faq">
  <summary>Do proactive alerts read my private messages or OTPs aloud?{{icon:add}}</summary>
  <div class="faq-body">No. Calendar Reminders and device system alerts announce directly, while genuine Emails, WhatsApp, Telegram messages, Phone SMS, missed calls, OTPs, and bank alerts emit only a 1-line sender-and-channel teaser (<code>TEASE_AND_ASK</code>). Full payloads stay in a RAM-only 20-minute Pending Inbox Buffer until you ask FastBrain to reveal them. See <a href="/documentation/proactive">Proactive Engine</a>.</div>
</details>

<details class="faq">
  <summary>How do I run diagnostics or uninstall cleanly?{{icon:add}}</summary>
  <div class="faq-body">Run <code>jarvis doctor</code> anytime for a full local health report. To remove JARVIS completely, run <code>jarvis uninstall</code> (or the <code>uninstall.ps1</code> one-liner) — it stops all processes, offers a Desktop backup of <code>.env</code>, memories, indexer config, MCP config, and sessions, then cleans shims, registry keys, <code>Run\Jarvis</code>, <code>Jarvis.lnk</code>, PATH, and <code>%LOCALAPPDATA%\Jarvis</code>. See <a href="/documentation/uninstall">Uninstall</a>.</div>
</details>