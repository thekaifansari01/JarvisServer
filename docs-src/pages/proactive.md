---
title: "Proactive Engine"
description: "JARVIS OS Agent v3.0 privacy-first Proactive Engine: real-time Gmail IMAP, WhatsApp Baileys, Telegram Telethon, Google Calendar, and Android Mobile Bridge listeners with four-decision Scout routing, 20-minute Pending Inbox Buffer, FastHudPill + Flux TTS reveal, and PROACTIVE_HITL_PROMPT safety."
updated: "2027-01-01"
published: "2026-12-07"
proficiency: "Intermediate"
---
# Proactive Engine {#proactive}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Live · v3.0</span>
    <span class="ui-hero-badge">{{icon:shield}}Privacy-First</span>
    <span class="ui-hero-badge">{{icon:hub}}5 Real-Time Listeners</span>
    <span class="ui-hero-badge">{{icon:bolt}}FastBrain Reveal</span>
  </div>
  <div class="ui-hero-title">The Proactive Engine</div>
  <p>JARVIS silently monitors authenticated Gmail, WhatsApp, Telegram, Google Calendar, and paired Android phones (SMS, missed calls, notifications, battery, and background transfers). Reminders and device status alerts announce clearly, while every private message, email, SMS, missed call, OTP, or bank alert is strictly gated behind a 1-line sender-only teaser so sensitive details are never spoken aloud without your consent.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Zero Speaker Leaks</h4><p>Bodies, subjects, OTP codes, and bank amounts remain silent until you explicitly ask to hear them.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:notifications_active}}</div><h4>Privacy-Tiered Routing</h4><p>Calendar reminders announce in full, device alerts fire cleanly, and private messages always use <code>TEASE_AND_ASK</code>.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:inbox}}</div><h4>Pending Inbox Buffer</h4><p>RAM-only buffer (up to 10 items, 20-minute TTL) avoids overwrites and supports delayed reveals.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Zero Agentic Overhead</h4><p>Teasers and reveals stay inside FastBrain (tool-free) using <code>FastHudPill</code> and Flux TTS / Edge-TTS.</p></div>
</div>

## Privacy-Tiered Routing Model {#proactive-tiers}

Batched events are evaluated by **Proactive Scout** (`PROACTIVE_API_KEY`, `PROACTIVE_MODEL`, `PROACTIVE_ENDPOINT` in `.env`) using a strict four-decision schema:

| Decision | Applies To | Spoken Output | Inbox Buffer |
| --- | --- | --- | --- |
| `IGNORE` | Promotional blasts, newsletters, automated marketing clutter | Silent (dropped) | Not stored |
| `ANNOUNCE_FULL` | **Calendar Reminders only** | Full title, local time, and details | Not needed |
| `SYSTEM_ALERT` | **Mobile Bridge device alerts** (low/full battery, large transfer completed/failed) | Crisp direct status line without activating confirmation mode | Not needed |
| `TEASE_AND_ASK` | **All genuine Emails, WhatsApp, Telegram, Phone SMS, Missed Calls, Phone Notifications, OTPs, and bank alerts** | 1-line sender + channel teaser only (e.g., *"HDFC Bank ki taraf se phone par SMS aaya hai. Aap bolo to bataun kya hai?"*) | Full payload queued in RAM (20m TTL) |

:::success icon=verified_user
**Mixed batches stay clean.** If a promotional email and a genuine WhatsApp message land inside the same batch window, Scout keeps only the genuine event IDs so clutter never enters your Pending Inbox Buffer.
:::

## The Five Background Listeners {#proactive-listeners}

Email, WhatsApp, Telegram, and Calendar listeners start only when credentials exist in `Data/SessionCookies/`, while the Mobile Bridge listener watches localhost WebSocket whenever a phone is paired. Every listener emits a structured `ProactiveEvent` carrying sender name, contact info, subject, body, attachment paths, and unique ID.

| Channel | Transport | Deduplication | Credential Gate | Key Safeguards |
| --- | --- | --- | --- | --- |
| **Gmail** | IMAP polling (10s) | `UIDVALIDITY:UID` | `token.enc` | Preserves unread state; skips tiny inline tracking pixels (&lt;25 KB) |
| **WhatsApp** | Baileys Node.js (`:3000`) | Unique Baileys message `id` | `auth_info_baileys/creds.json` | Structured JSON alerts with phone number; skips protocol/reaction events |
| **Telegram** | Telethon `events.NewMessage` | `(chat_id, msg_id)` tuple | `jarvis_telegram_session.session` | Real-time push without polling lag; skips bot self-chat &amp; channels; group toggle via `INCLUDE_GROUP_MESSAGES` |
| **Calendar** | Google Calendar API (60s, 15m window) | Persistent `announced_reminders.json` | `calendar_token.enc` | Survives restarts without duplicate alerts; priority flush |
| **Mobile Bridge** | Local WS `:8090/ws/events` | MD5 notification signature &amp; alert ID | `mobile_bridge_token.json` | Skips WhatsApp/Gmail/Telegram Android packages to avoid double alerts; OTP auto-clipboard; battery &amp; transfer alerts |

:::info icon=folder
**Automatic attachment vaulting.** Real email attachments and incoming WhatsApp/Telegram media save under `Documents/Jarvis/MediaVault/` (`Email_Attachments`, `WhatsApp_Media`, `Telegram_Media`) with absolute paths preserved for follow-up viewing or forwarding.
:::

## Pending Inbox Buffer &amp; FastBrain Reveal {#proactive-flow}

After a teaser is spoken, the full payload appends to the RAM-only **Pending Proactive Inbox Buffer** inside `core/brain/Memory/Memory.py` (up to 10 items, 20-minute TTL, never overwriting earlier unread items). A 180-second confirmation window listens for your reply, and `Processor.py` also matches delayed reveals by sender tokens or channel aliases:

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Ingest</span>
    <span class="arch-flow-node accent">5 Listeners</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">Priority Queue</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node purple">Proactive Scout</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Notify</span>
    <span class="arch-flow-node purple">TEASE_AND_ASK</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">Busy-Safe TTS</span>
    <span class="arch-flow-arrow">+</span>
    <span class="arch-flow-node">RAM Inbox (20m)</span>
  </div>
  <div class="arch-flow-row">
    <span class="arch-flow-label">Reveal</span>
    <span class="arch-flow-node accent">"Haan batao"</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">FastBrain (Tool-Free) → FastHudPill + Flux/Edge TTS</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">[Revealed Alert] Logged</span>
  </div>
</div>

| What You Say | Route | What Happens |
| --- | --- | --- |
| *"Haan batao"*, *"Sunao"*, *"Kya hai?"*, *"Rahul wala batao"* | **FastBrain** (`tools=None`, `is_proactive_reveal=True`) | Streams the full alert (body truncated safely past `4,000` chars) into Stage 2 **`FastHudPill`** and **Deepgram Flux / Edge-TTS**, recording sender contact &amp; attachments in history as `[Revealed Alert]` |
| *"Rehne de"*, *"Mat batao"*, *"Baad mein"* | **Instant Reply** (0 LLM calls) | Dismisses the active prompt immediately while keeping unread items buffered in RAM for 20 minutes |
| *"Wo message batao"* (later within 20m) | **FastBrain** (delayed reveal) | `_match_delayed_proactive_reveal()` matches unread buffered items by sender or channel even after the 180s confirmation window closes |
| *"Isko reply kar de"*, *"Attachment kholo"* | **AgenticBrain** (`PROACTIVE_HITL_PROMPT`) | Injects `[CONFIRMED PROACTIVE TASK DETAILS]` with sender phone/email, body, and saved attachment paths; outgoing replies still pass through Agent Panel ZMQ HITL confirmation |

<div class="storyboard">
  <div class="frame"><div class="frame-time">Step 1</div><div class="frame-desc">Message / SMS / Email arrives</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Step 2</div><div class="frame-desc">Scout emits 1-line teaser</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">User</div><div class="frame-desc">"Haan batao"</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Reveal</div><div class="frame-desc">FastBrain streams to FastHudPill + TTS</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Optional</div><div class="frame-desc">"Reply kar de" → Agentic HITL</div></div>
</div>

## Resilience, Busy Guards &amp; PROACTIVE_HITL_PROMPT {#proactive-resilience}

- **Strict HITL guard (`core/brain/prompts/proactive_prompt.py`):** Whenever `[PROACTIVE EVENT TRIGGER]` or `[CONFIRMED PROACTIVE TASK DETAILS]` is present, AgenticBrain dynamically loads `PROACTIVE_HITL_PROMPT` — preventing unconfirmed permanent actions (sending emails/messages or altering calendar/files) until you explicitly approve.
- **Non-blocking queue drain:** Only the dedicated speech worker waits on `is_jarvis_busy()` right before speaking, preventing voice collisions while keeping incoming events queued.
- **Zero-loss fallback:** If `PROACTIVE_MODEL` times out or hits a quota limit, Calendar reminders and genuine WhatsApp/Telegram/Phone SMS/Call alerts fall back to deterministic safe announcements/teasers instead of dropping silently.
- **HUD isolation:** Background announcements never overwrite active AgenticBrain HUD status on the Agent Panel.
- **Mute awareness:** Honors `command_mute_voice` and Telegram `/silent` sessions cleanly.

## Troubleshooting Proactive Alerts {#proactive-trouble}

<details class="faq"><summary>No proactive alerts are firing at all{{icon:add}}</summary><div class="faq-body">Run <code>jarvis doctor</code> to verify <code>PROACTIVE_API_KEY</code> is configured and check which sessions show <code>on</code>. Unauthenticated listeners are intentionally skipped on boot.</div></details>

<details class="faq"><summary>Emails arrive in Gmail but JARVIS stays silent{{icon:add}}</summary><div class="faq-body">Confirm IMAP is enabled in Gmail settings and <code>Data/SessionCookies/token.enc</code> exists. Only brand-new unread emails arriving after startup are evaluated; newsletters and promo blasts are dropped by Scout. Check <code>jarvis logs --warnings</code> for IMAP errors.</div></details>

<details class="faq"><summary>Telegram group chats are too noisy{{icon:add}}</summary><div class="faq-body">Set <code>INCLUDE_GROUP_MESSAGES = False</code> at the top of <code>Proactive/Telegram/TelegramProactive.py</code> and restart JARVIS to limit proactive alerts to personal DMs.</div></details>

<details class="faq"><summary>I asked late and JARVIS didn't reveal the older alert{{icon:add}}</summary><div class="faq-body">The Pending Inbox Buffer lives strictly in RAM for 20 minutes (up to 10 items). After expiry or restart, ask JARVIS directly to fetch recent messages or emails (e.g., <em>"Aaj ki unread emails check karo"</em>).</div></details>