---
title: "Telegram Bot"
description: "Control your PC remotely via Telegram bot with live step updates, /silent voice-mute mode, /status checks, and mid-run live feedback."
updated: "2026-12-10"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Telegram Bot {#telegram}

Trigger silent background PC commands from anywhere via Telegram. Perfect for when you're away from your desk.

:::info icon=info
**Telegram Remote Bot vs. Telegram Messenger Tool:** This page covers the **Remote Bot** (`jarvis bot --activate` with a BotFather token) used to control your PC remotely. To send messages or read personal Telegram chats via `telegram_action` and Proactive alerts, authenticate your personal account separately using `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, and `jarvis login --telegram`. See [Communication Tools](/documentation/tools#tools-comms).
:::

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Telegram account</strong> on your phone</li>
              <li><strong>BotFather bot</strong> created (saves token)</li>
              <li><strong>JARVIS stopped</strong> for activation</li>
            </ul>
          </div>
        </div>

## Setup {#telegram-setup}

1. **Create a bot** — message [@BotFather](https://t.me/BotFather) on Telegram, send `/newbot`, follow the prompts, and copy the token.
2. **Stop JARVIS** on your PC. The bot activation command requires it to be offline.
3. **Run activation:** `jarvis bot --activate`
4. **Paste your BotFather token** when prompted.
5. **Start JARVIS** again. Send any message to your bot on Telegram to confirm.

## Remote commands {#telegram-commands}

Once connected, you can message your bot on Telegram the same way you'd talk to JARVIS at your desk. Examples:

- *"Open VS Code"*
- *"What's my CPU usage?"*
- *"Summarize my last 3 emails"*
- *"Take a screenshot and send it"*
- *"Lock the PC"*

| Telegram Command | Behavior |
| --- | --- |
| `<any message>` | Runs the command on your PC, suppresses desktop popups, streams Agentic step updates to Telegram, and mirrors execution in the PC terminal |
| `/silent <command>` | Runs the command with both desktop popups and PC speaker TTS muted (tagged `[TELEGRAM · SILENT]` in terminal) |
| `/status` | Reports whether JARVIS is currently idle or busy executing a task |
| *Message while busy* | Automatically injected into the active AgenticBrain run as live mid-execution feedback |

## Status & control {#telegram-status}

```text title="terminal"
jarvis bot --status      # show live status
jarvis bot --deactivate  # revoke & offline the bot
```
