---
title: "Android Bridge"
description: "Control Android from Windows over token-authenticated local WiFi using Termux:API and WebSockets. Features 15 structured actions, HITL-guarded SMS and calls, resumable multi-GB background transfers, UDP LAN auto-discovery, live notification mirroring, and OTP auto-clipboard."
updated: "2026-12-10"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Android Bridge {#android}

Control your Android phone natively from Windows over token-authenticated local WiFi using Termux:API and a persistent WebSocket bridge. Features 15 structured actions, HITL-guarded SMS and calls, resumable multi-GB background transfers, live notification mirroring, OTP auto-clipboard, and automatic LAN IP discovery — no SSH, no root, no cloud relay.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Android phone</strong> with Termux + Termux:API (from <strong>F-Droid</strong> — Play Store builds restrict SMS &amp; call logs)</li>
              <li><strong>Both devices</strong> on the same WiFi network</li>
              <li><strong>JARVIS running</strong> on your PC</li>
            </ul>
          </div>
        </div>

## Setup & Pairing {#android-setup}

1. **Install Termux and Termux:API from F-Droid**, then run `pkg install python termux-api` and `termux-setup-storage` inside Termux.
2. **Connect both devices to the same WiFi.** The bridge runs strictly over your local network.
3. **Open the Unified Portal** on your PC: `http://127.0.0.1:8000` → click the **Mobile Bridge** tab. If your PC has multiple adapters or a VPN, pick your WiFi LAN IP from the IP dropdown and click Refresh.
4. **Scan the QR code** or paste the pairing command in Termux. The command automatically embeds your local `X-Jarvis-Token`, saves the client to `~/.jarvis_bridge.py`, probes installed Termux:API capabilities, and connects immediately.
5. **Approve Termux:API permissions** on your phone screen (contacts, SMS, call logs, storage, location, notification access). For `open_on_phone` and `dialog_prompt` to pop up while Termux is minimized on Android 10+, grant Termux **Display over other apps** in Android Settings.

## Structured Mobile Actions {#android-actions}

Instead of making the LLM guess raw shell flags, `mobile_action` exposes structured high-level actions with local filtering on the phone and a `raw_command` escape hatch:

| Action | What it does | Notes |
| --- | --- | --- |
| `search_contacts` | Searches phone contacts locally by name or number | Auto-used before `ask_user` when a contact number isn't in LTM |
| `read_sms` / `send_sms` | Filters recent SMS or sends a new text message | `send_sms` always triggers the Agent Panel HITL preview |
| `call_logs` / `make_call` | Fetches missed/recent calls or places a direct call | `make_call` always triggers the Agent Panel HITL confirmation |
| `get_notifications` / `dismiss_notification` | Reads active phone notifications or clears one by ID | Also mirrored live in the Portal dashboard |
| `set_wallpaper` | Applies a transferred image to homescreen, lockscreen, or both | Pairs directly with `image_command` + `file_transfer_action` |
| `open_on_phone` | Opens a transferred PDF/image or URL directly on phone screen | Uses `termux-open` / `termux-open-url` |
| `find_phone` | Boosts alarm/media/ring volume, force-vibrates, and speaks aloud | Works even when the phone is on silent or vibrate |
| `location` | Fetches phone coordinates + Google Maps link | Defaults to fast `network` mode (1–2s); optional `gps` |
| `device_status` | Live battery, charging state, temperature, free storage, WiFi info | Synced into AgenticBrain's `[NETWORK]` ephemeral context |
| `record_audio` | Records phone mic audio (1–120s) to `/sdcard/JarvisShare` | Pull directly to PC via `file_transfer_action` |
| `dialog_prompt` | Shows a native Android confirm, text, radio, or sheet dialog | Interactive phone-side prompts via `termux-dialog` |
| `raw_command` | Custom Termux shell commands, torch, camera capture, or `am start` | Blocks bypassing SMS/call HITL confirmation |

## Large File Transfers (1–4 GB+ Ready) {#android-transfers}

`file_transfer_action` and drag-and-drop in the Portal stream files in 256 KB chunks so RAM usage stays flat even on 4 GB machines:

- **Auto async background mode (>50 MB):** Movies and large archives launch as background jobs and return a `job_id` immediately so AgenticBrain never blocks or hits loop timeout. JARVIS announces completion automatically when done.
- **HTTP `Range` resume:** `pc_to_mobile` downloads write to a temporary `.part` file and resume via `206 Partial Content` if WiFi hiccups mid-transfer.
- **Inactivity timeout & space checks:** Instead of failing after a fixed 90 seconds, transfers stay alive as long as chunks flow (stalling only after 60s of zero movement) and verify destination free disk space with a 50 MB headroom buffer before starting.
- **Live progress & Cancel:** Exact byte-size headers drive accurate 0–100% Portal progress bars with a one-click **Cancel** button and `job_id` status/cancel checks from chat.
- **Android Share Sheet hook:** Pairing installs a `~/bin/termux-file-editor` hook so you can share any photo, PDF, or file directly from Android's native Share menu to Termux and upload straight to `Documents/Jarvis/JarvisShare/`.
- **Magic tokens:** Use `__latest_photo__` or `__latest_screenshot__` (or the Portal's **Photo** / **Latest Shot** buttons) to pull recent media without guessing Android paths.

## Live Notifications, OTP Auto-Copy & Proactive Alerts {#android-live}

The Termux client runs a lightweight 8-second notification diff watcher (filtering ongoing media players and progress bars to stay battery-friendly and avoid Android's phantom process killer):

- **Live Portal feed & quick actions:** Incoming alerts appear in the Mobile Bridge tab with 1-click **OTP copy**, **Dismiss**, two-way PC ↔ phone clipboard sync (`clipboard_get` / `clipboard_set`), live command activity logs, and capability badges (`API`, `Storage`, `SMS`, `Calls`, `Notif`).
- **Context-aware OTP auto-clipboard:** When an SMS or notification matches strict OTP context patterns, the 4–8 digit code auto-copies to your PC clipboard while filtering out false positives such as currency amounts (`₹`, `Rs`, `$`) and 4-digit years (`19xx`/`20xx`). Toggle it anytime from the Portal's **Auto-Copy OTP** switch.
- **Zero duplicate alerts:** WhatsApp, Gmail, and Telegram Android packages are ignored by default so they never double-fire alongside JARVIS's PC listeners.
- **Proactive Sentinel integration:** Phone SMS, missed calls, bank/UPI alerts, and delivery notifications flow into the privacy-first `TEASE_AND_ASK` pipeline (never reading OTPs or amounts aloud), while low battery (≤15%), full charge (100%), and background transfer completion fire crisp system alerts.

## Persistent Background Mode & Auto-Discovery {#android-persistent}

The client acquires a Termux wake-lock and uses extended WebSocket ping tolerances so heavy transfers don't drop the socket. If your router reassigns your PC's DHCP IP or you switch hotspots, the phone automatically broadcasts a token-hashed UDP discovery ping on port `8091` after consecutive reconnect failures to locate your PC's new LAN IP — no re-pairing required.

## Windows Firewall (TCP 8090 & UDP 8091) {#android-firewall}

On mobile hotspots or WiFi networks marked **Public**, Windows Defender Firewall may block inbound bridge traffic (TCP `8090`) or LAN auto-discovery pings (UDP `8091`). Run these once in an elevated PowerShell window:

```text title="terminal"
New-NetFirewallRule -DisplayName "Jarvis Mobile Bridge TCP 8090" -Direction Inbound -Protocol TCP -LocalPort 8090 -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "Jarvis Mobile Discovery UDP 8091" -Direction Inbound -Protocol UDP -LocalPort 8091 -Action Allow -Profile Any
```

:::danger icon=security
**Token-authenticated LAN bridge.** On first boot, the bridge generates a 32-byte secret saved in `Data/SessionCookies/mobile_bridge_token.json`. Every LAN HTTP call, WebSocket connection, and browser Portal request requires a valid `X-Jarvis-Token` — preventing unauthorized devices on shared or college WiFi from accessing port `8090`. For remote access outside your WiFi, use the Telegram bot instead.
:::
