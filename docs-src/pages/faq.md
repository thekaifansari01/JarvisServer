---
title: "Frequently Asked Questions"
description: "Common JARVIS questions answered: cost, hardware requirements, data safety, LLM support, MCP integration, and comparison with ChatGPT and Claude."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Beginner"
---
# Frequently Asked Questions {#faq}

Short answers to the most common questions.

<details class="faq">
          <summary>Is it really free?{{icon:add}}</summary>
          <div class="faq-body">Yes. GPLv3. You can run it entirely on local LLMs with zero API cost, or mix free-tier cloud providers. No subscription, no feature gate, no telemetry.</div>
        </details>

<details class="faq">
          <summary>Does it work on Mac or Linux?{{icon:add}}</summary>
          <div class="faq-body">Currently Windows-only. GUI automation, PC monitoring, and the Termux bridge assume Windows paths and APIs. Cross-platform support is on the roadmap.</div>
        </details>

<details class="faq">
          <summary>Is my data safe?{{icon:add}}</summary>
          <div class="faq-body">Credentials are AES-encrypted locally. Conversation history and memory graphs stay on disk. Only LLM API calls leave your machine — and you can switch to local models entirely with zero cloud calls.</div>
        </details>

<details class="faq">
          <summary>What hardware do I need?{{icon:add}}</summary>
          <div class="faq-body">JARVIS was developed on an Intel i5-3210M with 4 GB RAM. If your machine can run Windows 11 and a browser, it can run JARVIS. More RAM = snappier local embeddings and faster boot.</div>
        </details>

<details class="faq">
          <summary>Does RAG / memory need API keys?{{icon:add}}</summary>
          <div class="faq-body">No. Both the LTM semantic graph and RAG index use the local <code>BAAI/bge-small-en-v1.5</code> model (33M params, ~130 MB). Embeddings run on CPU with zero cloud calls, quotas, or cost.</div>
        </details>

<details class="faq">
          <summary>Which LLMs does it support?{{icon:add}}</summary>
          <div class="faq-body">Any OpenAI-compatible endpoint. Groq, Regolo, OpenRouter, Gemini's OpenAI endpoint, Ollama, LM Studio, vLLM, or any OpenAI-schema API. Configure two providers — <code>PRIMARY_*</code> and <code>FALLBACK_*</code> — and JARVIS auto-routes on failure.</div>
        </details>

<details class="faq">
          <summary>Can I add capabilities without editing code?{{icon:add}}</summary>
          <div class="faq-body">Yes — via MCP. Run <code>jarvis mcp add</code> or edit <code>Data/mcp_servers.json</code>, and <code>MCPWatcher</code> hot-reloads the server's tools into the Agentic Brain within ~2 seconds as <code>mcp__&lt;server&gt;__&lt;tool&gt;</code> with zero restarts.</div>
        </details>

<details class="faq">
          <summary>Do proactive alerts read my private messages or OTPs aloud?{{icon:add}}</summary>
          <div class="faq-body">Never. Calendar Reminders and device system alerts (low/full battery, transfer completion) announce directly, while every incoming Email, WhatsApp, Telegram message, Phone SMS, missed call, phone notification, OTP, or bank alert emits only a 1-line sender-and-channel teaser (<code>TEASE_AND_ASK</code>). Full content stays in a RAM-only 20-minute Pending Inbox Buffer and is revealed by FastBrain only when you confirm. See <a href="/documentation/proactive">Proactive Engine</a>.</div>
        </details>

<details class="faq">
          <summary>How is this different from ChatGPT or Claude?{{icon:add}}</summary>
          <div class="faq-body">Those are chat interfaces. JARVIS is an <em>agent</em> — it takes actions on your actual system, remembers you across months, corrects itself mid-task, and reaches out proactively. It doesn't just answer; it does.</div>
        </details>

<details class="faq">
          <summary>How do I uninstall JARVIS?{{icon:add}}</summary>
          <div class="faq-body">Single PowerShell command (one-liner). It stops all background services, cleans the registry and PATH, removes the global CLI, and deletes the install folder. It also prompts to back up your <code>.env</code>, memory graph, and MCP config to Desktop first. See the <a href="/documentation/uninstall">Uninstall</a> page for the exact command and step-by-step walkthrough.</div>
        </details>
