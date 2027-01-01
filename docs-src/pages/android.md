---
title: "Android Bridge"
description: "Control Android from Windows over token-authenticated local WiFi using Termux:API and WebSockets: 15 structured actions, HITL-guarded SMS and calls, resumable multi-GB transfers, UDP LAN auto-discovery, notification mirroring, and OTP auto-clipboard."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Android Bridge {#android}

Control your Android phone from Windows over token-authenticated local WiFi using Termux:API and a persistent WebSocket bridge (`tools/MobileBridge/server.py`, default port `8090` configurable via `JARVIS_MOBILE_PORT`). It exposes 15 structured actions, HITL-guarded SMS and calls, resumable multi-GB background transfers, live notification mirroring, OTP auto-clipboard, and automatic LAN IP discovery — no SSH, no root, no cloud relay.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Android phone</strong> with Termux + Termux:API (from <strong>F-Droid</strong> — Play Store builds typically restrict SMS &amp; call logs)</li>
      <li><strong>Both devices</strong> on the same WiFi network</li>
      <li><strong>JARVIS running</strong> on your PC (verify `:8090 Mobile Bridge` with <code>jarvis doctor</code>)</li>
    </ul>
  </div>
</div>

## Setup &amp; Pairing {#android-setup}

1. **Install Termux and Termux:API from F-Droid**, then run `pkg install python termux-api` and `termux-setup-storage` inside Termux.
2. **Connect both devices to the same WiFi.** Traffic stays strictly on your local network.
3. **Open the Unified Portal** on your PC at `http://127.0.0.1:8000` and switch to the **Mobile Bridge** tab. If your PC has multiple network adapters or a VPN, select your WiFi LAN IP from the dropdown and click Refresh.
4. **Scan the QR code** or paste the pairing command in Termux. It embeds your local `X-Jarvis-Token`, saves the client to `~/.jarvis_bridge.py`, probes installed Termux:API capabilities, and connects immediately.
5. **Grant Termux:API permissions** on your phone (contacts, SMS, call logs, storage, location, notification access). For `open_on_phone` and `dialog_prompt` while Termux is minimized on Android 10+, allow **Display over other apps** in Android Settings.

## Structured Mobile Actions {#android-actions}

Instead of guessing raw shell syntax, `mobile_action` invokes structured endpoints (`/api/structured_action` and `/api/execute`) with phone-side filtering and a guarded `raw_command` fallback:

| Action | What it does | Notes |
| --- | --- | --- |
| `search_contacts` | Searches phone contacts locally by name or number | Used automatically before `ask_user` when a WhatsApp phone number isn't found via `memory_actions` |
| `read_sms` / `send_sms` | Filters recent SMS or sends a new text message | `send_sms` always raises the Agent Panel ZMQ HITL card (inline body editing supported) |
| `call_logs` / `make_call` | Fetches missed/recent calls or places a direct call | `make_call` always raises the Agent Panel ZMQ HITL confirmation |
| `get_notifications` / `dismiss_notification` | Reads active phone notifications or clears one by ID | Mirrored live in the Portal dashboard |
| `set_wallpaper` | Applies a transferred image to homescreen, lockscreen, or both | Pairs directly with `image_command` + `file_transfer_action` |
| `open_on_phone` | Opens a transferred PDF/image or URL directly on phone screen | Uses `termux-open` / `termux-open-url` |
| `find_phone` | Boosts alarm/media/ring volume, vibrates, and speaks aloud | Works even when the phone is muted or on vibrate |
| `location` | Returns coordinates and a Google Maps link | Fast `network` mode by default; optional `gps` |
| `device_status` | Live battery, charging state, temperature, free storage, WiFi info | Synced into AgenticBrain's `[NETWORK]` context via `connected_devices_meta.json` |
| `record_audio` | Records phone mic audio (`1`–`120s`) to `/sdcard/JarvisShare` | Timeout scales automatically with duration; pull via `file_transfer_action` |
| `dialog_prompt` | Displays native Android confirm, text, radio, or sheet dialog | Interactive phone prompt via `termux-dialog` |
| `raw_command` | Custom Termux shell commands, torch, camera capture, or `am start` | Blocks bypassing SMS/call HITL confirmation |

## Large File Transfers (1–4 GB+ Ready) {#android-transfers}

`file_transfer_action` and drag-and-drop in the Portal call `/api/transfer` and stream files in chunks so RAM stays low even on modest laptops:

- **Auto async background mode (>50 MB):** Large videos and archives launch as background jobs and return a `job_id` immediately so AgenticBrain never blocks. Check live progress or cancel anytime via `file_transfer_action` (`job_id`, `cancel=true`).
- **HTTP `Range` resume:** `pc_to_mobile` transfers write to a `.part` file and resume via `206 Partial Content` after transient WiFi drops.
- **Inactivity timeout &amp; space checks:** Transfers stay alive as long as chunks flow and verify destination free disk space with a headroom buffer before starting.
- **Android Share Sheet hook:** Pairing installs `~/bin/termux-file-editor` so you can share files directly from Android's Share menu into `Documents/Jarvis/JarvisShare/`.
- **Magic tokens:** Pass `__latest_photo__` or `__latest_screenshot__` (or use the Portal's **Photo** / **Latest Shot** buttons) to pull recent media without typing Android paths.

## Live Notifications, OTP Auto-Copy &amp; Proactive Alerts {#android-live}

The Termux client runs a lightweight 8-second notification diff watcher (filtering ongoing media players and progress bars to stay battery-friendly):

- **Live Portal feed &amp; quick actions:** Shows incoming alerts, 1-click **OTP copy**, **Dismiss**, two-way PC ↔ phone clipboard sync (`clipboard_get` / `clipboard_set`), live command activity logs, and capability badges (`API`, `Storage`, `SMS`, `Calls`, `Notif`).
- **Context-aware OTP auto-clipboard:** Matches OTP context patterns while filtering currency amounts (`₹`, `Rs`, `$`) and 4-digit years (`19xx`/`20xx`). Toggle anytime via the Portal's **Auto-Copy OTP** switch.
- **Zero duplicate alerts:** WhatsApp, Gmail, and Telegram Android packages are ignored by default so they do not double-fire alongside JARVIS's PC listeners.
- **Proactive Engine integration:** Phone SMS, missed calls, bank/UPI alerts, and notifications flow into the privacy-first `TEASE_AND_ASK` pipeline (keeping OTPs and amounts silent until you ask), while low/full battery and transfer completion emit `SYSTEM_ALERT` announcements.

## Persistent Background Mode &amp; Auto-Discovery {#android-persistent}

The client uses a Termux wake-lock and generous WebSocket ping tolerances during large transfers. If your router reassigns your PC's DHCP IP or you switch hotspots, the phone broadcasts a token-hashed UDP discovery ping on port `8091` (`JARVIS_MOBILE_PORT + 1`) after repeated reconnect failures to locate your PC automatically without re-pairing.

## Windows Firewall (TCP 8090 &amp; UDP 8091) {#android-firewall}

On hotspots or WiFi profiles marked **Public**, Windows Defender Firewall may block inbound bridge traffic (TCP `8090`) or auto-discovery pings (UDP `8091`). Run these once in an elevated PowerShell window:

```powershell title="terminal"
New-NetFirewallRule -DisplayName "Jarvis Mobile Bridge TCP 8090" -Direction Inbound -Protocol TCP -LocalPort 8090 -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "Jarvis Mobile Discovery UDP 8091" -Direction Inbound -Protocol UDP -LocalPort 8091 -Action Allow -Profile Any
```

If you override `JARVIS_MOBILE_PORT` in `.env`, adjust the TCP port (and UDP `port + 1`) in those rules accordingly.

:::danger icon=security
**Token-authenticated LAN bridge.** On first boot, the bridge creates a secret stored at `Data/SessionCookies/mobile_bridge_token.json`. Every HTTP call, WebSocket connection, and Portal request requires the `X-Jarvis-Token` header — blocking unauthorized devices on shared WiFi. For access outside your LAN, use the [Telegram Bot](/documentation/telegram) instead.
:::

:::info icon=terminal
**Diagnostics:** Run `jarvis doctor` to check port `:8090` status and tail live bridge traffic with `jarvis logs --source mobile --follow` (`Data/logs/mobile_bridge.log`).
:::