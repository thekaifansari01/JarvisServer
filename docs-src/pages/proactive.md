---
title: "Proactive Engine"
description: "JARVIS privacy-first Proactive Engine: real-time Gmail IMAP, WhatsApp Baileys, Telegram Telethon, Google Calendar, and Android Mobile Bridge listeners with two-tier voice alerts, system alerts, 20-minute Pending Inbox Buffer, and instant tool-free FastBrain reveal."
updated: "2026-12-08"
published: "2026-12-07"
proficiency: "Intermediate"
---
# Proactive Engine {#proactive}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Live</span>
            <span class="ui-hero-badge">{{icon:shield}}Privacy-First</span>
            <span class="ui-hero-badge">{{icon:hub}}5 Real-Time Listeners</span>
            <span class="ui-hero-badge">{{icon:bolt}}&lt;1s FastBrain Reveal</span>
          </div>
          <div class="ui-hero-title">The Proactive Engine</div>
          <p>JARVIS silently monitors your authenticated Gmail, WhatsApp, Telegram, Google Calendar, and paired Android phone (SMS, missed calls, notifications, battery, and background transfers) in the background. Calendar Reminders and device system alerts announce clearly, while every incoming message, email, SMS, missed call, OTP, or bank alert is strictly gated behind a 1-line sender-only teaser so private information is never read aloud over speakers without your permission.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Zero Speaker Leaks</h4><p>Message bodies, subjects, OTP codes, and bank amounts stay silent until you explicitly ask to hear them.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:notifications_active}}</div><h4>Two-Tier Routing</h4><p>Reminders announce in full immediately; all personal messages, emails, and alerts use TEASE_AND_ASK.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:inbox}}</div><h4>Pending Inbox Buffer</h4><p>RAM-only 10-item buffer with 20-minute TTL prevents message overwrites and supports delayed reveals.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Zero Agentic Overhead</h4><p>Announcements never wake AgenticBrain — saving thousands of tokens and revealing messages in under 1 second.</p></div>
        </div>

## Two-Tier Privacy Model {#proactive-tiers}

Incoming batched events are evaluated by **Proactive Scout** (configured via `PROACTIVE_MODEL` in `.env`) using a strict three-decision schema in `Proactive/prompts.py`:

| Decision | Applies To | Spoken Output | Inbox Buffer |
| --- | --- | --- | --- |
| `IGNORE` | Promotional blasts, newsletters, automated marketing clutter | Silent (dropped) | Not stored |
| `ANNOUNCE_FULL` | **Calendar Reminders only** | Full title, readable local time, and details (starts with `[focused]`) | Not needed |
| `SYSTEM_ALERT` | **Mobile Bridge device alerts** (low/full battery, large transfer done/failed) | Direct crisp status announcement without activating confirmation mode | Not needed |
| `TEASE_AND_ASK` | **All genuine Emails, WhatsApp, Telegram, Phone SMS, Missed Calls, Phone Notifications, OTPs, and bank alerts** | 1-line sender + channel teaser only: *"HDFC Bank ki taraf se phone par SMS aaya hai. Aap bolo to bataun kya hai?"* | Full payload queued (20m TTL) |

:::success icon=verified_user
**Mixed batches stay clean.** If a promotional email and a genuine WhatsApp message arrive in the same 4-second batch window, Scout returns only the genuine `keep_event_ids` so spam is discarded and never pollutes your Pending Inbox Buffer.
:::

## The Five Background Listeners {#proactive-listeners}

Email, WhatsApp, Telegram, and Calendar listeners are strictly opt-in (starting only when local credentials exist in `Data/SessionCookies/`), while the Mobile Bridge listener connects over localhost WebSocket whenever a phone is paired. Every listener pushes a structured `ProactiveEvent` carrying sender name, exact contact, subject, body, attachment paths, and unique ID.

| Channel | Transport | Deduplication | Credential Gate | Key Safeguards |
| --- | --- | --- | --- | --- |
| **Gmail** | IMAP polling (10s) | `UIDVALIDITY:UID` | `token.enc` | Never auto-marks emails as read; skips inline tracking pixels <25 KB |
| **WhatsApp** | Baileys Node.js `:3000` | Unique Baileys message `id` | `auth_info_baileys/creds.json` | Structured JSON alerts with phone number; ignores protocol/reaction ghost events; 200-item queue cap |
| **Telegram** | Telethon real-time `events.NewMessage` | `(chat_id, msg_id)` tuple | `jarvis_telegram_session.session` | Zero polling lag or FloodWait risk; skips bot self-chat & channels; group toggle via `INCLUDE_GROUP_MESSAGES` |
| **Calendar** | Google Calendar API (60s, 15m window) | Persistent `announced_reminders.json` | `calendar_token.enc` | Survives restarts without duplicate alerts; 0.25s priority flush; local time formatting |
| **Mobile Bridge** | Local WS `:8090/ws/events` | MD5 notification signature & alert ID | `mobile_bridge_token.json` | Ignores WhatsApp/Gmail/Telegram Android packages to avoid double alerts; context-aware OTP auto-clipboard; battery & transfer alerts |

:::info icon=folder
**Automatic attachment vaulting.** Real email attachments and incoming WhatsApp or Telegram media are downloaded automatically to `Documents/Jarvis/MediaVault/` (`Email_Attachments`, `WhatsApp_Media`, `Telegram_Media`) with exact file paths preserved for follow-up inspection or forwarding.
:::

## Pending Inbox Buffer & Instant FastBrain Reveal {#proactive-flow}

Once a teaser is spoken, the full structured message payload is appended to a thread-safe, RAM-only **Pending Proactive Inbox Buffer** inside `Memory.py` (up to 10 items, 20-minute TTL, never overwriting earlier unread messages). A 180-second confirmation window listens for your next reply:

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
            <span class="arch-flow-node green">FastBrain (Tool-Free, &lt;1s)</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node">Memory Logged</span>
          </div>
        </div>

| What You Say | Route | What Happens |
| --- | --- | --- |
| *"Haan batao"*, *"Sunao"*, *"Kya hai?"*, *"Rahul wala batao"* | **FastBrain** (tool-free) | Streams the full message, OTP, or alert cleanly in under 1 second, shows Typing Popup, and records sender contact + attachment paths to memory |
| *"Rehne de"*, *"Mat batao"*, *"Baad mein"* | **Instant Reply** (0 API calls) | Dismisses confirmation immediately with a brief acknowledgment while keeping the item buffered for 20 minutes |
| *"Wo message batao"* (minutes later) | **FastBrain** (delayed reveal) | Matches buffered unread items by sender or channel even after the 180-second prompt window has expired |
| *"Isko reply kar de"*, *"Attachment kholo"* | **AgenticBrain** | Injects exact sender phone/email, message body, and saved file paths directly into AgenticBrain (still gated by ZMQ HITL before sending) |

<div class="storyboard">
          <div class="frame"><div class="frame-time">0.0s</div><div class="frame-desc">WhatsApp / Email arrives</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">~0.8s</div><div class="frame-desc">Scout emits 1-line teaser</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">User</div><div class="frame-desc">"Haan batao"</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">&lt;1.0s</div><div class="frame-desc">FastBrain reads full message</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">Optional</div><div class="frame-desc">"Reply kar de" → Agentic HITL</div></div>
        </div>

## Resilience, Busy Guards & Fallbacks {#proactive-resilience}

- **Non-blocking queue drain:** The Scout loop never blocks on active user sessions. Only the dedicated speech worker waits on `is_jarvis_busy_callback()` right before calling `speak()`, preventing voice collisions while keeping the queue live.
- **Zero-loss Reminder fallback:** If `PROACTIVE_MODEL` times out or hits a quota limit while a Calendar Reminder is queued, a deterministic fallback formatter announces the reminder directly instead of dropping it.
- **Direct message fallback:** If the Scout API is unreachable, genuine WhatsApp, Telegram, Phone Call, and Phone SMS events still emit a deterministic privacy-safe teaser rather than disappearing silently.
- **Smart spam filtering:** Dumb body-level `"unsubscribe"` keyword drops are disabled so genuine bank, GitHub, and security emails are never discarded; only obvious promotional Gmail subjects are fast-filtered before Scout evaluation.
- **HUD isolation:** Background speech announcements never overwrite or clear an active AgenticBrain HUD status on the Agent Panel.

## Troubleshooting Proactive Alerts {#proactive-trouble}

<details class="faq"><summary>No proactive alerts are firing at all{{icon:add}}</summary><div class="faq-body">Verify <code>PROACTIVE_API_KEY</code> is set in <code>.env</code> and that at least one integration is authenticated via <code>jarvis login --mail</code>, <code>--whatsapp</code>, <code>--telegram</code>, or <code>--calendar</code>. Unauthenticated listeners are intentionally skipped on boot.</div></details>

<details class="faq"><summary>Emails arrive in Gmail but JARVIS stays silent{{icon:add}}</summary><div class="faq-body">Confirm IMAP is enabled in Gmail settings and <code>Data/SessionCookies/token.enc</code> exists. Only brand-new unread emails arriving after JARVIS starts are evaluated; newsletters and promotional blasts are silently ignored by Scout.</div></details>

<details class="faq"><summary>Telegram group chats are too noisy{{icon:add}}</summary><div class="faq-body">Set <code>INCLUDE_GROUP_MESSAGES = False</code> at the top of <code>Proactive/Telegram/TelegramProactive.py</code> and restart JARVIS to restrict Telegram proactive alerts strictly to personal DMs.</div></details>

<details class="faq"><summary>I said "batao" late and JARVIS didn't read the older message{{icon:add}}</summary><div class="faq-body">The Pending Inbox Buffer holds up to 10 items in RAM for 20 minutes. After 20 minutes (or a restart), ask JARVIS directly to fetch recent emails or chats (e.g., <em>"Aaj ki unread emails check karo"</em>).</div></details>
