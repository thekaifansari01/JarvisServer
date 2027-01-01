---
title: "Lifecycle & Shutdown"
description: "JARVIS OS Agent v3.0 Windows lifecycle: native jarvis.exe launcher with instant single-instance wake, close-to-tray WH_MOUSE_LL hook, WM_POWERBROADCAST sleep/wake recovery, warm InputPopup teardown, faulthandler crash logging, ServiceWatchdog, and parallel graceful shutdown."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Advanced"
---
# Lifecycle &amp; Shutdown {#lifecycle-shutdown}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Resilient · v3.0</span>
    <span class="ui-hero-badge">{{icon:shield}}Single-Instance Wake</span>
    <span class="ui-hero-badge">{{icon:sync}}Sleep/Wake Recovery</span>
    <span class="ui-hero-badge">{{icon:monitor_heart}}Watchdog</span>
  </div>
  <div class="ui-hero-title">Lifecycle &amp; Shutdown</div>
  <p>JARVIS v3.0 coordinates a native compiled <code>Data\bin\jarvis.exe</code> launcher, 8 background services (including the Unified Portal), the Liquid Obsidian overlay suite, a warm <code>InputPopup --daemon</code>, and Windows sleep/wake recovery. Shutdown is guarded by an idempotent flag, Windows console/signal handlers, and parallel thread teardown — while atomic file writes keep <code>memories.jsonl</code> and sessions safe.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:bolt}}</div><h4>Instant Single-Instance Wake</h4><p>Win32 Named Mutex + Event restores the running window instantly instead of spawning duplicate processes.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Sleep/Wake Recovery</h4><p>Hidden <code>JarvisPowerMonitor</code> window catches <code>WM_POWERBROADCAST</code> to refresh STT, TTS, MCP, Baileys, and Telegram.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:lock}}</div><h4>Close-to-Tray Hook</h4><p>Clicking the console <strong>X</strong> button hides JARVIS silently to the system tray when tray mode is ready.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:speed}}</div><h4>Parallel Teardown</h4><p><code>stop_all_services()</code> terminates all 8 background services concurrently with a <code>2.5s</code> join timeout each.</p></div>
</div>

## Native Launcher &amp; Single-Instance Wake {#lifecycle-lock}

In v3.0, `SetupRegistry.py` compiles `launcher/JarvisLauncher.cs` via Windows .NET `csc.exe` into `Data\bin\jarvis.exe` with the embedded `Data\icons\jarvis.ico` icon and registers the Start Menu shortcut (`Jarvis.lnk`):

- **Deterministic Mutex &amp; Wake Event:** Both `JarvisLauncher.cs` and `main.py` hash the normalized installation path (first 16 hex chars of SHA-256) to create `Local\JarvisOSAgent_Mutex_<hash>` and `Local\JarvisOSAgent_Wake_<hash>`.
- **Zero-duplicate wake:** Running `jarvis` (or clicking the Start Menu icon) while JARVIS is already running signals the wake event so `restore_console()` brings the hidden tray window straight back to the foreground (`--tray` launches stay silent and do not pop up).
- **Orphan &amp; PID lock guards:** `.jarvis.lock` remains as a secondary PID liveness check for CLI safety commands (`login`, `logout`, `memory --clear`, `reset --hard`, `bot --activate`).
- **Crash diagnostic hold:** When launched standalone, if `main.py` exits unexpectedly with a non-zero code (and closing wasn't requested), `JarvisLauncher.cs` keeps the console open displaying exact paths to `Data\logs\jarvis.log` and `Data\logs\faulthandler.log`.
- **Native crash logging:** `main.py` enables Python `faulthandler` writing native segfault/Qt crash traces to `Data\logs\faulthandler.log` (checked by `jarvis doctor` and `jarvis logs --source fault`).

:::warning icon=warning
**Stale lock file.** After a forced `taskkill /F`, delete `.jarvis.lock` in the repo root only if no JARVIS `python.exe` / `jarvis.exe` process remains active in Task Manager.
:::

## System Tray &amp; Close-to-Tray Hook {#lifecycle-tray}

`pystray` and `Pillow` are bundled in `requirements.txt`. The tray icon prioritizes `Data/icons/jarvis.png` (falling back to SVG cache or drawn orb), and `main.py` applies `WM_SETICON` to the console window at runtime:

| Action | Behavior |
| --- | --- |
| **`jarvis --tray`** | Starts silently hidden in the system tray |
| **`jarvis startup --on` / `--off` / `--status`** | Manages silent `--tray` auto-start via `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\Jarvis` |
| **Click console `X` button** | Intercepted by a DPI-aware low-level mouse hook (`WH_MOUSE_LL` checking `HTCLOSE` / DWM caption bounds) — **hides to tray** instead of killing JARVIS |
| **Minimize console** | Auto-hides to tray (polled every `150ms`) |
| **Tray → Open Jarvis** | Restores console window and brings it to foreground |
| **Tray → Exit Jarvis** | Triggers full graceful `shutdown_jarvis()` |

:::info icon=info
**Console QuickEdit disabled.** `main.py` disables Windows QuickEdit mode on startup so accidentally clicking inside the terminal never pauses stdout or stalls the event loop.
:::

## Windows Sleep / Wake Recovery {#lifecycle-power}

`main.py` spawns a hidden `HWND_MESSAGE` window (`JarvisPowerMonitor`) listening for `WM_POWERBROADCAST` (`PBT_APMRESUMEAUTOMATIC` and `PBT_APMRESUMESUSPEND`) with a 10-second debounce:

1. Waits roughly `3` seconds after resume so Windows audio drivers and WiFi stabilize.
2. Refreshes microphone/STT pipeline (`stt.recover_after_sleep()`).
3. Reinitializes audio output (`tts.reinit_audio_output()`).
4. Runs `BackgroundServices.recover_after_sleep()` to reconnect dropped MCP servers (`mcp_manager.recover()`), restart Baileys if `creds.json` exists and it stopped, and restart Telegram remote if configured and stopped.
5. Prints a `Power` status notice inside the TrueColor terminal UI.

## When Shutdown Triggers {#lifecycle-triggers}

| Trigger | OS Event / Source | Handler |
| --- | --- | --- |
| **Ctrl + C / Ctrl + Break** | `SIGINT` / `SIGBREAK` | `signal_handler()` |
| **External termination** | `SIGTERM` | `signal_handler()` |
| **Console close (fallback), logoff, shutdown** | `CTRL_CLOSE_EVENT`, `CTRL_LOGOFF_EVENT`, `CTRL_SHUTDOWN_EVENT` | `_win_ctrl_handler()` (waited up to `4.5s` by `JarvisLauncher.cs`) |
| **Tray → Exit Jarvis** | GUI menu click | `shutdown_jarvis()` |
| **Voice exit phrases** | *"exit jarvis"*, *"quit jarvis"*, *"shutdown jarvis"*, *"band ho jao jarvis"* | Breaks main loop cleanly |
| **Process exit / loop end** | `atexit` / `finally` | `shutdown_jarvis()` |

## Graceful Shutdown Sequence {#lifecycle-sequence}

<div class="arch-flow">
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 1</span><span class="arch-flow-node accent">Guard &amp; Hooks</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Set <code>_shutdown_started</code>, stop close/power hooks, close Mutex &amp; wake handles</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 2</span><span class="arch-flow-node accent">Console &amp; Tray</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Restore console if needed, clear custom icon, set shutdown flag, delete <code>.jarvis.lock</code>, stop tray</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 3</span><span class="arch-flow-node purple">Flush &amp; Workers</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Flush loaded memory hooks (<code>memories.jsonl</code> is already written atomically on every update), cancel thread pool, stop STT/TTS/pygame &amp; Proactive Agent</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 4</span><span class="arch-flow-node purple">Watchdog &amp; Daemon</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Stop ServiceWatchdog and send <code>{"cmd":"quit"}</code> to warm <code>InputPopup --daemon</code></span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 5</span><span class="arch-flow-node green">Parallel Teardown</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Terminate all 8 background services concurrently (<code>2.5s</code> join timeout each)</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">Phase 6</span><span class="arch-flow-node green">Cleanup &amp; Exit</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Run <code>proc_manager.cleanup()</code>, flush <code>faulthandler.log</code>, call <code>os._exit()</code></span></div>
</div>

The 8 services stopped in parallel by `stop_all_services()` are: **Unified Portal**, **Agent Panel**, **STT Popup**, **Baileys Server**, **Mobile Bridge**, **Telegram Remote**, **RAG Engine + Indexer Dashboard**, and **MCP Manager**.

:::info icon=info
**Idempotent double Ctrl+C.** Once `_shutdown_started` is set under `_shutdown_lock`, repeat signals return immediately without interrupting cleanup. Calling `os._exit()` at the end avoids stray `atexit` threads respawning during exit.
:::

## Subprocess Manager &amp; Service Watchdog {#lifecycle-watchdog}

- **`ProcessManager` (`core/utils/ProcessManager.py`):** Tracks every spawned child process (`AgentPanel`, `SttPopup`, `InputPopup`, `Baileys`, `MobileBridge`, `UnifiedPortal`) and kills full process trees recursively on stop/cleanup so orphan workers do not linger.
- **`ServiceWatchdog`:** Monitors background services periodically, restarting crashed services only when credentials/prerequisites exist (skipping unauthenticated integrations) and backing off after repeated failures:

| Service | Endpoint / Port | Gate / Prerequisite |
| --- | --- | --- |
| **Baileys (WhatsApp)** | `:3000` | `Data/SessionCookies/auth_info_baileys/creds.json` |
| **STT Popup** | UDP `:5556` | Microphone available &amp; not `no_wake` |
| **Mobile Bridge** | `:8090` (`/api/health`) | Always enabled (35s startup grace) |
| **Indexer Dashboard** | `:8080` | `is_rag_engine_init_started` |
| **Unified Portal** | `:8000` | RAG dashboard port available &amp; bridge ready |
| **Telegram Remote** | Polling | `Data/SessionCookies/telegram_bot_token.enc` |
| **MCP Manager** | `stdio` / `URL` | `is_mcp_enabled` &amp; `is_mcp_ready` |

## What Persists vs What Stops {#lifecycle-saved}

| Persists safely on disk | Terminated on exit |
| --- | --- |
| `memories.jsonl` (atomic `.jsonl.tmp` swap on every write) | Agent Panel + resident TypingPopup / overlays |
| `master_chat_history.jsonl`, `daily_summaries.jsonl`, retry queue | STT Popup &amp; warm `InputPopup --daemon` |
| RAG ChromaDB index + `rag_hashes.json` | Baileys Node.js server &amp; Mobile Bridge |
| Encrypted `SessionCookies/` tokens &amp; `secret.key` | Unified Portal &amp; Indexer Dashboard |
| `.env`, `Data/mcp_servers.json`, `.jarvis_state.json` | Telegram remote listener &amp; MCP subprocesses |
| `Data/logs/` (rotating logs + `faulthandler.log`) | Thread pool workers &amp; active audio playback |

## Command Handler Guards {#lifecycle-handler}

`CommandHandler.py` checks `is_shutting_down()` before starting a command, mid-chain, and right after `process_command()` returns — ensuring a task started right before exit does not trigger side effects after shutdown begins. Saying **`"stop"`** silences active TTS and clears the FIFO Fast Chain queue without shutting down JARVIS.

## Troubleshooting Lifecycle {#lifecycle-trouble}

<details class="faq"><summary>Clicking X didn't close JARVIS — it's still running{{icon:add}}</summary><div class="faq-body">Expected in v3.0. The close-to-tray hook hides JARVIS cleanly into the Windows system tray so voice and proactive listeners stay alive. Right-click the tray icon and choose <strong>Exit Jarvis</strong> (or press <code>Ctrl+C</code> inside the console) to shut down completely.</div></details>

<details class="faq"><summary>Re-running <code>jarvis</code> exited immediately instead of starting a new window{{icon:add}}</summary><div class="faq-body">Expected single-instance behavior — it sent a wake signal to your already-running instance and brought that console to the front. Run <code>jarvis doctor</code> to view the active PID.</div></details>

<details class="faq"><summary>JARVIS stopped responding or lost audio after Windows woke from sleep{{icon:add}}</summary><div class="faq-body">Wait ~5 seconds for <code>JarvisPowerMonitor</code> to finish reinitializing STT, TTS, MCP, Baileys, and Telegram. Check <code>jarvis logs --grep "resume"</code> or run <code>jarvis doctor</code> if a microphone or service stayed offline.</div></details>

<details class="faq"><summary>Unexpected crash with no visible traceback{{icon:add}}</summary><div class="faq-body">Check native crash output with <code>jarvis logs --source fault</code> (<code>Data/logs/faulthandler.log</code>) and core errors with <code>jarvis logs --errors</code>.</div></details>