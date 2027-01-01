> Source: https://jarvis-os-agent.vercel.app/documentation/telegram
> Updated: 2027-01-01

# Telegram Bot
Control your Windows PC remotely from anywhere using a private Telegram bot backed by live status updates, `/silent` voice-muted commands, and mid-execution feedback.

> [!INFO]
> **Telegram Remote Bot vs. Telegram Messenger Tool:** This page covers the **Remote Bot** (`jarvis bot --activate` using a BotFather token) for controlling your PC remotely. To read personal Telegram chats, receive personal DM proactive alerts, or send messages via `telegram_action`, authenticate your personal account separately using `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, and `jarvis login --telegram`. See [Communication Tools](/documentation/tools#tools-comms).

<div class="prereq-box">
  
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Telegram account</strong> on your phone or desktop</li>
      <li><strong>Bot token</strong> created via <code>@BotFather</code> (<code>/newbot</code>)</li>
      <li><strong>Your numeric Telegram Chat ID</strong> (message <code>@userinfobot</code> on Telegram)</li>
      <li><strong>JARVIS stopped</strong> while running <code>--activate</code> or <code>--deactivate</code></li>
    </ul>
  </div>
</div>

## Setup
1. **Create a bot:** Message [@BotFather](https://t.me/BotFather), send `/newbot`, and copy the API token.
2. **Find your Chat ID:** Message `@userinfobot` on Telegram and copy your numeric ID (mandatory for access control).
3. **Stop JARVIS** if it is currently running — `jarvis bot --activate` enforces that the agent is offline before updating credentials.
4. **Run activation:**

```powershell
jarvis bot --activate
```

5. **Enter the Bot Token and Chat ID** when prompted. JARVIS verifies the token live against Telegram's `getMe` API and saves the token, bot metadata, and `allowed_chat_id` encrypted locally to `Data/SessionCookies/telegram_bot_token.enc`.
6. **Start JARVIS.** The remote bot listener starts automatically in the background (and reconnects automatically after Windows wakes from sleep).

> [!DANGER]
> **Locked to your Chat ID.** Only messages coming from your configured numeric `allowed_chat_id` are accepted — keeping random users from issuing commands to your PC even if they discover your bot username.

## Remote commands
Message your bot just like you would speak or type to JARVIS on your PC:

- *"Open VS Code"*
- *"What's my CPU usage?"*
- *"Summarize my last 3 emails"*
- *"Take a screenshot and send it"*
- *"Lock the PC"*

| Telegram Command | Behavior |
| --- | --- |
| `<any message>` | Runs on your PC with desktop popups suppressed (`force_silent_agentic=true`), mirrors status in the PC terminal, and streams updates back to Telegram |
| `/silent <command>` | Runs with **both** desktop popups and PC speaker TTS muted (`command_mute_voice=true`, tagged `telegram · silent` in the terminal UI) |
| `/status` | Reports whether JARVIS is idle or busy executing a task |
| *Message while busy* | Routes directly into the running AgenticBrain task as live mid-execution feedback |

## Status &amp; control
`jarvis bot --status` runs safely while JARVIS is active. `--deactivate` requires JARVIS to be stopped — it calls Telegram's `deleteWebhook` endpoint (`drop_pending_updates=true`) and removes the encrypted token file:

```powershell
jarvis bot --status
jarvis bot --deactivate
```

> [!INFO]
> **Diagnostics:** Run `jarvis doctor` anytime to confirm `RemoteBot:on` under `Integrations → Sessions`.
