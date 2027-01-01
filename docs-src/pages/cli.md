---
title: "CLI Reference"
description: "Complete JARVIS OS Agent v3.0 CLI reference: startup modes (--tray, --verbose, --debug, no_wake), global hotkeys, jarvis doctor diagnostics, Windows auto-start, live log viewer, hot-reload MCP timeout flags, auth, memory, and updater commands."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# CLI Reference {#cli}

All commands are available globally via the native `Data\bin\jarvis.exe` launcher after running `install.ps1` or `SetupRegistry.py`.

:::warning icon=warning
**Stop JARVIS before running `login`, `logout`, `memory --clear`, `reset --hard`, or `bot --activate` / `--deactivate`.** Safe to run live while JARVIS is active: `jarvis logs`, `jarvis mcp`, `jarvis doctor`, `jarvis startup`, and `jarvis bot --status`.
:::

## Startup modes {#cli-modes}

| Command | Behavior |
| --- | --- |
| `jarvis` | Starts JARVIS with the 24-bit TrueColor boot matrix and clean control-plane UI (re-running wakes the existing instance instead of duplicating) |
| `jarvis --tray` | Starts silently minimized to the Windows system tray |
| `jarvis --verbose` / `-v` | Curated telemetry — adds agent thoughts, timings, retries, and warnings |
| `jarvis --debug` | Full raw logger output in console |
| `jarvis no_wake` | Text-only / hotkey mode (`Ctrl+Shift+J`) without starting the wake-word listener |
| `jarvis --help` | Prints complete CLI usage help |

## Global hotkeys (while JARVIS is running) {#cli-hotkeys}

| Shortcut | Action |
| --- | --- |
| `Ctrl+Shift+J` | Opens the warm floating text input popup (`<30ms` launch; works in `no_wake` and no-mic modes) |
| `Ctrl+Shift+Space` | Instant voice listen without saying the wake word (requires microphone) |
| `Esc` / Mouse Move | Immediately aborts active GUI automation |

## Diagnostics & Windows auto-start {#cli-diagnostics}

| Command | Action |
| --- | --- |
| `jarvis doctor` | Runs a full Rich diagnostic table covering Python 3.11 64-bit, active PID, native `jarvis.exe` freshness, Start Menu shortcut, auto-start state, `.env` keys & endpoint mismatches, mic/speaker, Azure/Vosk wake & Silero/WebRTC VAD models, ports (`8000`, `8090`, `5556`, `5557`), Node/Baileys, MCP JSON validity, logged-in sessions, and `faulthandler.log` |
| `jarvis startup --on` | Enables silent `--tray` auto-start via `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\Jarvis` |
| `jarvis startup --off` | Disables Windows login auto-start |
| `jarvis startup --status` | Shows current auto-start status and registered launcher command |

## Live log viewer (works while JARVIS is ON) {#cli-logs}

Inspect color-coded rotating logs from a second terminal with automatic rotation detection:

| Command | Action |
| --- | --- |
| `jarvis logs` | Prints the last 80 lines of `Data/logs/jarvis.log` |
| `jarvis logs --follow` / `-f` | Streams new log lines in real time (`Ctrl+C` to stop) |
| `jarvis logs --errors` / `-e` | Shows only `ERROR` and `CRITICAL` entries |
| `jarvis logs --warnings` / `-w` | Shows `WARNING`, `ERROR`, and `CRITICAL` entries |
| `jarvis logs --level <lvl>` | Minimum level filter: `debug`, `info`, `warn`, `error`, or `critical` |
| `jarvis logs --source <src>` | Log source: `jarvis`, `mobile`, `portal`, `baileys`, `panel`, `stt`, or `fault` |
| `jarvis logs --grep <word> -n 200` | Case-insensitive keyword search with tail count (up to `5000` lines) |

## MCP server management (live hot-reload) {#cli-mcp}

| Command | Action |
| --- | --- |
| `jarvis mcp list` | Lists all configured MCP servers, transport type (`STDIO` / `URL`), and status |
| `jarvis mcp add <name> <cmd/url> [args...] [-e K=V]` | Adds or updates a server (hot-reloads live). Extra flags: `-H`/`--header K=V`, `--cwd <dir>`, `--timeout <sec>`, `--call-timeout <sec>`, `--max-timeout <sec>` |
| `jarvis mcp remove <name>` | Removes an MCP server and unloads its tools |
| `jarvis mcp enable <name>` | Enables a disabled MCP server |
| `jarvis mcp disable <name>` | Temporarily disables an MCP server without deleting config |
| `jarvis mcp test <name> [--timeout SECONDS]` | Tests connection (activity-aware startup timeout up to 300s for `npx`/`uvx` downloads) and lists discovered tools |

## Authentication {#cli-auth}

| Command | Action |
| --- | --- |
| `jarvis login --whatsapp` | WhatsApp Web QR authentication |
| `jarvis login --telegram` | Telegram phone + OTP (+ 2FA if enabled) |
| `jarvis login --mail` | Gmail interactive setup (IMAP/SMTP App Password) |
| `jarvis login --calendar` | Google Calendar OAuth2 |
| `jarvis login --all` | Batch authenticate all services |

:::info icon=mail
**Gmail App Password setup (~1 min).** Enable 2-Step Verification on your Google Account, create a 16-character App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), then run `jarvis login --mail`. Credentials are encrypted locally into `Data/SessionCookies/token.enc`.
:::

## Logout {#cli-logout}

| Command | Action |
| --- | --- |
| `jarvis logout --whatsapp` | Removes WhatsApp session and local Baileys chat DB |
| `jarvis logout --telegram` | Revokes and deletes Telethon session |
| `jarvis logout --mail` | Removes local Gmail credentials and sync state |
| `jarvis logout --calendar` | Revokes and deletes Google Calendar token |
| `jarvis logout --all` | Removes and revokes all local sessions |

## Remote bot {#cli-bot}

| Command | Action |
| --- | --- |
| `jarvis bot --activate` | Verifies BotFather token + mandatory Chat ID and stores encrypted token (JARVIS must be OFF) |
| `jarvis bot --deactivate` | Deletes webhook and removes encrypted bot token (JARVIS must be OFF) |
| `jarvis bot --status` | Shows active bot name, username, and allowed Chat ID |

## Memory & reset {#cli-memory}

| Command | Action |
| --- | --- |
| `jarvis memory --clear` | Clears `Data/jarvis_memory/` while keeping active sessions |
| `jarvis reset --hard` | Factory reset — wipes memory, all sessions, and Telegram bot token |

## Update & maintenance {#cli-update}

| Command | Action |
| --- | --- |
| `jarvis update` | Backs up user data, checks for updates, applies release, refreshes native launcher if stale |
| `jarvis update --check` | Checks update status without modifying files |
| `jarvis update --channel <stable\|edge\|pinned>` | Switches release channel |
| `jarvis update --rollback` | Restores previous working commit and backup |
| `jarvis update --force` | Forces codebase and Python/Node dependency re-sync |
| `jarvis uninstall` | Launches the complete system uninstaller (cleans shims, registry, `Run\Jarvis`, and `Jarvis.lnk`) |

Common shorthand aliases are also recognized in help hints (`--doctor` / `diag` / `health`, `--startup` / `autostart`, `tail`, `--logs`, `--rollback`, `--update`, `--uninstall`, `purge`). Full guide: [Update & Rollback](/documentation/update).