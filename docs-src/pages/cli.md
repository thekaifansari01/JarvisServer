---
title: "CLI Reference"
description: "Complete JARVIS CLI reference: startup verbosity modes (--verbose, --debug, no_wake), live log viewer (jarvis logs), login, logout, memory, reset, bot, update, and live hot-reload MCP commands."
updated: "2026-12-09"
published: "2026-11-01"
proficiency: "Intermediate"
---
# CLI Reference {#cli}

All commands are available globally after running `SetupRegistry.py` once.

:::warning icon=warning
**Stop JARVIS before running memory, login, or reset commands.** Running them while JARVIS is active may corrupt state. `jarvis logs` and `jarvis mcp` are safe to run live while JARVIS is active.
:::

## Startup modes {#cli-modes}

| Command | Behavior |
| --- | --- |
| `jarvis` | Default clean control-plane UI — boot checklist, commands, per-tool outcomes with durations and 1-line error reasons, HITL waits, proactive alerts, and automatic `ERROR`/`CRITICAL` log notices |
| `jarvis --verbose` / `-v` | Curated engineering telemetry — adds 1-line agent thought summaries, tool start markers, router/provider fallback details, warning bridge, and proactive filter logs |
| `jarvis --debug` | Streams raw `RichHandler` logger output directly to the console (auto-mutes the UI error bridge to prevent duplicate lines) |
| `jarvis no_wake` | Starts in text-only / hotkey mode (`Ctrl+Shift+J`) without initializing the wake word listener |

## Live log viewer (works while JARVIS is ON) {#cli-logs}

Inspect color-coded logs from a second terminal without cluttering the main JARVIS console. Supports automatic rotation detection during live tailing:

| Command | Action |
| --- | --- |
| `jarvis logs` | Print the last 80 lines of `Data/logs/jarvis.log` |
| `jarvis logs --follow` / `-f` | Stream new log lines in real time (`Ctrl+C` to stop) |
| `jarvis logs --errors` / `-e` | Filter strictly to `ERROR` and `CRITICAL` entries |
| `jarvis logs --warnings` / `-w` | Filter to `WARNING`, `ERROR`, and `CRITICAL` entries |
| `jarvis logs --level <lvl>` | Minimum level filter: `debug`, `info`, `warn`, `error`, or `critical` |
| `jarvis logs --source <src>` | Switch log source: `jarvis`, `mobile`, `portal`, `baileys`, `panel`, `stt`, or `fault` |
| `jarvis logs --grep <word> -n 200` | Case-insensitive keyword search with custom tail count (up to 5,000 lines) |

## Authentication {#cli-auth}

| Command | Action |
| --- | --- |
| `jarvis login --whatsapp` | WhatsApp Web QR authentication |
| `jarvis login --telegram` | Telegram phone + OTP |
| `jarvis login --mail` | Gmail interactive setup (IMAP/SMTP App Password) |
| `jarvis login --calendar` | Google Calendar OAuth2 |
| `jarvis login --all` | Batch authenticate all integrations |

:::info icon=mail
**Gmail App Password setup (~1 min, no OAuth limits).** Enable 2-Step Verification on your Google Account, generate a 16-character App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), then run `jarvis login --mail`. JARVIS verifies live IMAP/SMTP access before encrypting your credentials locally to `Data/SessionCookies/token.enc`.
:::

## Logout {#cli-logout}

| Command | Action |
| --- | --- |
| `jarvis logout --whatsapp` | Destroy WhatsApp session |
| `jarvis logout --telegram` | Destroy Telegram session |
| `jarvis logout --mail` | Remove local Gmail credentials & sync state |
| `jarvis logout --calendar` | Revoke Calendar tokens |
| `jarvis logout --all` | Remove & revoke all local sessions |

## MCP server management (live hot-reload) {#cli-mcp}

| Command | Action |
| --- | --- |
| `jarvis mcp list` | List all configured MCP servers and their status |
| `jarvis mcp add <name> <cmd/url> [args...] [-e K=V]` | Add or update an MCP server (hot-reloads live if JARVIS is ON) |
| `jarvis mcp remove <name>` | Remove an MCP server and unload its tools immediately |
| `jarvis mcp enable <name>` | Enable a disabled MCP server live |
| `jarvis mcp disable <name>` | Temporarily disable an MCP server without deleting config |
| `jarvis mcp test <name>` | Test connection to a server and list discovered tools |

## Remote bot {#cli-bot}

| Command | Action |
| --- | --- |
| `jarvis bot --activate` | Configure & activate Telegram bot (JARVIS must be OFF) |
| `jarvis bot --deactivate` | Revoke & offline the bot (JARVIS must be OFF) |
| `jarvis bot --status` | Show live bot status |

## Memory & reset {#cli-memory}

| Command | Action |
| --- | --- |
| `jarvis memory --clear` | Purge contextual memory (keeps sessions) |
| `jarvis reset --hard` | Factory reset — wipes memory, vectors, sessions |
| `jarvis --help` | Global help |

## Update & maintenance {#cli-update}

| Command | Action |
| --- | --- |
| `jarvis update` | Check for updates and upgrade to the latest release |
| `jarvis update --check` | Check update status without applying changes |
| `jarvis update --channel <stable\|edge\|pinned>` | Switch update release channel |
| `jarvis update --rollback` | Roll back to the previous working version and restore backup |
| `jarvis update --force` | Force re-sync codebase and Python/Node dependencies |
| `jarvis uninstall` | Run the complete system uninstaller |

Full walkthrough: [Update & Rollback](/documentation/update). None of these commands corrupt state — the updater performs a Desktop backup of `.env`, memory graph, and MCP config before touching any file.
