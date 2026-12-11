---
title: "Lifecycle & Shutdown"
description: "JARVIS 14-step graceful shutdown: idempotent guard, 7 signal handlers, 6-phase choreography, parallel teardown in 2.6 seconds, SubprocessManager tree kill, lock file, and ServiceWatchdog."
updated: "2026-12-09"
published: "2026-11-01"
proficiency: "Advanced"
---
# Lifecycle & Shutdown {#lifecycle-shutdown}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Graceful</span>
            <span class="ui-hero-badge">{{icon:shield}}Signal-Safe</span>
            <span class="ui-hero-badge">{{icon:monitor_heart}}Watchdog</span>
            <span class="ui-hero-badge">{{icon:restart_alt}}Auto-Recovery</span>
          </div>
          <div class="ui-hero-title">Lifecycle &amp; Shutdown</div>
          <p>JARVIS ships 8 background services (including the Unified Portal), 3 Qt overlays, a Node.js bridge, and dozens of subprocesses. Every one of them needs to die cleanly — but the memory graph, behavioral patterns, and session state must survive. The lifecycle system is a 14-step graceful shutdown choreography guarded by an idempotent flag, 7 signal handlers, and a parallel service-teardown that completes in ~2.6 seconds.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:lock}}</div><h4>Idempotent Guard</h4><p>Double Ctrl+C is safe — the second press returns instantly.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:notifications_active}}</div><h4>7 Exit Paths</h4><p>Ctrl+C, Ctrl+Break, window close, logoff, shutdown — all covered.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:save}}</div><h4>State Preserved</h4><p>LTM graph and behavioral engine save before any process is killed.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:speed}}</div><h4>2.6s Total</h4><p>8 services tear down in parallel, not sequentially.</p></div>
        </div>

## When Shutdown Triggers {#lifecycle-triggers}

JARVIS registers handlers for every standard exit path — plus a few Windows-specific ones that signals alone can't catch:

| # | Trigger | OS Event / Signal | Handler |
| --- | --- | --- | --- |
| 1 | **Ctrl + C** | `SIGINT` | `signal_handler()` |
| 2 | **Ctrl + Break** | `SIGBREAK` | `signal_handler()` |
| 3 | **External taskkill** | `SIGTERM` | `signal_handler()` |
| 4 | **Window X button** | `CTRL_CLOSE_EVENT (2)` | `_win_ctrl_handler()` |
| 5 | **Windows logoff** | `CTRL_LOGOFF_EVENT (5)` | `_win_ctrl_handler()` |
| 6 | **System shutdown** | `CTRL_SHUTDOWN_EVENT (6)` | `_win_ctrl_handler()` |
| 7 | **Tray → Exit** | GUI click | `shutdown_jarvis()` |
| 8 | **Python process exit** | `atexit` | Lambda → `shutdown_jarvis()` |
| 9 | **Main loop end** | — | `finally` block |

:::warning icon=warning
**Signals alone don't catch the X button.** On Windows, clicking the window close button sends `CTRL_CLOSE_EVENT` — not `SIGTERM`. Without the `ctypes.windll.kernel32.SetConsoleCtrlHandler` registration, JARVIS would hang as a zombie process whenever you closed the console window.
:::

## The 14-Step Shutdown Sequence {#lifecycle-sequence}

Every shutdown follows the same 6-phase choreography. Each phase is guarded — if it fails, the next still runs.

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 1</span><span class="arch-flow-node accent">Guard &amp; Flag</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Acquire lock, set <code>_shutdown_started</code>, break main loop</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 2</span><span class="arch-flow-node accent">Graceful Signals</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Restore console, set shutdown event, remove lock file, stop tray</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 3</span><span class="arch-flow-node purple">Save State</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Persist LTM graph + Behavioral Pattern Engine</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 4</span><span class="arch-flow-node purple">Stop Workers</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Cancel thread pool, stop Proactive Agent &amp; TTS audio</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 5</span><span class="arch-flow-node green">Parallel Teardown</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">8 services killed in parallel, 2.5s max each</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Phase 6</span><span class="arch-flow-node green">Hard Exit</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Process tree cleanup, <code>os._exit(0)</code></span></div>
        </div>

:::success icon=bolt
**Parallel teardown = 8× speedup.** 8 services × 2.5s timeout = 20s if sequential. But `stop_all_services()` spawns 8 threads — total wall-clock is ~2.5s regardless of count. Shutdown stays under 3 seconds on any hardware.
:::

:::info icon=info
**Why `os._exit()` not `sys.exit()`?** `sys.exit()` runs more Python cleanup — atexit handlers, finally blocks, garbage collection. But JARVIS has already done all cleanup manually. `os._exit()` skips everything — guaranteeing no stray handler accidentally respawns a thread or writes to a corrupted state during teardown.
:::

<div class="storyboard">
          <div class="frame"><div class="frame-time">0 ms</div><div class="frame-desc">Signal received — guard acquires lock</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">10 ms</div><div class="frame-desc">Console restored, lock file removed</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">300 ms</div><div class="frame-desc">LTM graph + behavioral engine saved</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">800 ms</div><div class="frame-desc">Thread pool cancelled, TTS stopped</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">2.5 s</div><div class="frame-desc">All 8 services terminated in parallel</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">2.6 s</div><div class="frame-desc"><code>os._exit(0)</code> — clean exit</div></div>
        </div>

:::warning icon=warning
**Second Ctrl+C is safe.** The `_shutdown_started` flag returns instantly from `shutdown_jarvis()`. Users instinctively mash Ctrl+C when shutdown is slow — no double-kill, no exception, no half-state.
:::

## Subprocess Manager — Process Tree Control {#lifecycle-subprocess}

Every spawned process is tracked by a singleton `SubprocessManager` registered with `atexit`:

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Manager</span><span class="arch-flow-node purple">SubprocessManager</span><span style="color: var(--text-muted); font-size: 0.75rem;">singleton · atexit-registered</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Children</span><span class="arch-flow-node">AgentPanel</span><span class="arch-flow-node">SttPopup</span><span class="arch-flow-node">Baileys</span><span class="arch-flow-node">MobileBridge</span><span class="arch-flow-node">MCP</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Kill</span><span class="arch-flow-node green">psutil recursive tree</span><span style="color: var(--text-muted); font-size: 0.75rem;">3s graceful → 2s force</span></div>
        </div>

| Feature | Behavior |
| --- | --- |
| **Singleton pattern** | One manager, one process registry |
| **Windows flags** | `CREATE_NEW_PROCESS_GROUP` — Ctrl+Break propagates to children |
| **Unix flags** | `start_new_session=True` — separate session, no TTY hogging |
| **Tree kill** | `psutil.Process(pid).children(recursive=True)` — orphans impossible |
| **Timeout & Pruning** | Thread-safe child tracking with auto-pruning of exited handles; 2.5s child grace + parent force-kill fallback |
| **atexit registration** | Even uncaught exceptions trigger cleanup |
| **Idempotent** | Called twice? Second is a no-op |

:::info icon=info
**`CREATE_NEW_PROCESS_GROUP` matters.** Without it, Ctrl+C in the console would propagate to ALL child processes at once — Qt overlays would crash mid-render, Node.js would abandon partial writes. With it, the manager sequences shutdown — graceful, one service at a time.
:::

## The Lock File — One Instance Only {#lifecycle-lock}

JARVIS refuses to start if another instance is already running. A lock file with the current PID prevents duplicate launches:

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Startup</span><span class="arch-flow-node accent">create_lock_file()</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Writes current PID</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Second launch</span><span class="arch-flow-node">is_jarvis_running()</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Checks if PID is alive</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">On shutdown</span><span class="arch-flow-node green">remove_lock_file()</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Frees JARVIS for next launch</span></div>
        </div>

:::warning icon=warning
**Stale lock file.** If JARVIS crashes hard (`taskkill /F /IM python.exe`), the atexit handler may not run — the lock file lingers. Next startup shows "Already running" even though nothing is. **Fix:** delete the lock file manually, or check Task Manager for the rogue `python.exe` and kill it.
:::

## Service Watchdog — Auto-Recovery {#lifecycle-watchdog}

The watchdog thread checks every service on a 5-second interval. If one crashes, it restarts — but only if credentials exist and the service is *supposed* to be running.

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Check</span><span class="arch-flow-node accent">Every 5s</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Is service running?</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">If down</span><span class="arch-flow-node">Has creds?</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">No → skip (log once/min)</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">If ready</span><span class="arch-flow-node purple">Restart</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">After 3 strikes → 120s backoff</span></div>
        </div>

| Service | Port | Ready Check | Creds Required |
| --- | --- | --- | --- |
| **Baileys (WhatsApp)** | `:3000` | — | `auth_info_baileys/creds.json` |
| **STT Popup** | UDP `:5556` | — | Microphone available |
| **Mobile Bridge** | `:8090` | — | Always true |
| **Indexer Dashboard** | `:8080` | `is_rag_engine_init_started` | Always true |
| **Unified Portal** | `:8000` | `is_rag_engine_init_started` AND bridge running | Both backends reachable |
| **Telegram Remote** | — | `is_telegram_remote_init_started` | `telegram_bot_token.enc` |
| **MCP Manager** | — | `is_mcp_ready` | `is_mcp_enabled` |

:::success icon=check_circle
**Smart skip.** If WhatsApp login isn't done (no `creds.json`), the watchdog doesn't restart Baileys — it skips entirely. Logs once per minute. This is production-grade: don't retry things that aren't meant to run.
:::

:::warning icon=warning
**3 strikes + 120s backoff.** If a service fails 3 times consecutively (e.g., port conflict), the watchdog backs off for 120 seconds. Prevents infinite restart loops from melting the CPU.
:::

## System Tray Integration {#lifecycle-tray}

When you minimize the console, it hides to the system tray — not the taskbar. A daemon thread checks the window state every 250ms.

| Action | Effect |
| --- | --- |
| **Left-click tray icon** | Restore console, lock window size |
| **Right-click → Open Jarvis** | Restore + foreground |
| **Right-click → Exit Jarvis** | Graceful shutdown |
| **Minimize console** | Auto-hide to tray (250ms poll) |
| **Close window** | Full shutdown (via CTRL_CLOSE) |

:::info icon=info
**Optional dependency.** `pystray` and `PIL` are not installed by default. Without them JARVIS still runs — you just can't minimize to tray. Install: `pip install pystray pillow`.
:::

## Console Locking (Windows Polish) {#lifecycle-console}

On Windows, JARVIS locks the console window to a specific size and style — 96 × 28 grid, 860 × 540 pixels, resize buttons removed. This is polish, not restriction.

| Console Type | Behavior |
| --- | --- |
| **Windows Terminal** (`WT_SESSION` set) | Skips buffer resize (handled by WT itself), applies via ANSI escape |
| **Legacy conhost** | Full `SetConsoleScreenBufferSize` + `SetConsoleWindowInfo` |
| **Non-Windows** | Falls back to ANSI escape `\033[8;{rows};{cols}t` |

:::warning icon=warning
**QuickEdit disabled.** QuickEdit is the Windows feature where clicking in the console selects text and *pauses the process*. On a busy output stream, a mis-click freezes the whole thing. JARVIS disables QuickEdit at startup — no accidental freezes.
:::

## What Gets Saved vs Killed {#lifecycle-saved}

| ✅ Saved (before exit) | ❌ Killed (during exit) |
| --- | --- |
| LTM semantic graph | Agent Panel subprocess |
| Behavioral Pattern Engine state | STT Popup subprocess |
| Session cookies (untouched) | Baileys WhatsApp server |
| Conversation history (incremental) | Mobile Bridge server |
| RAG vector index (on disk) | RAG Indexer Dashboard |
| Config in `.env` (untouched) | Telegram polling thread |
| Dashboard folder rules | MCP manager + MCP subprocesses |
| MCP server configs | Input Popup (if open) |
| Telegram token (encrypted) | Thread pool in-flight tasks |
| Auth tokens (untouched) | Pygame audio device |

:::success icon=check_circle
**Nothing lost.** Memory graph, behavioral patterns, conversation history — all saved *before* any kill signal is sent. Even Windows logoff (CTRL_LOGOFF) runs steps 9–10 before step 15. State survives everything short of a power cut.
:::

## Command Handler Guards {#lifecycle-handler}

Commands behave deterministically during shutdown — no half-executed side effects:

- **Pre-check:** `if is_shutting_down(): return` — drops incoming commands immediately
- **Mid-check:** After `process_command()`, another check — if shutdown started mid-processing, actions aren't executed
- **Interrupt check:** `if interrupt.is_interrupted(): return` — voice interrupt support
- **Empty guard:** Empty strings and `None` dropped before processing

:::info icon=info
**Dual shutdown check.** The handler checks `is_shutting_down()` *twice* — before and after `process_command()`. A 5-second AgenticBrain task that started before shutdown **won't execute its side effects** if shutdown triggers mid-run. Critical: you don't want an email going out after Ctrl+C.
:::

## Troubleshooting Shutdown {#lifecycle-trouble}

<details class="faq"><summary>Ctrl+C doesn't exit — JARVIS stays running{{icon:add}}</summary><div class="faq-body">One of the background services is hung (likely MCP or WhatsApp). Wait 3s for parallel teardown, then press Ctrl+C again — the idempotent guard makes it safe. If still stuck, open another terminal and run <code>taskkill /F /PID &lt;pid&gt;</code>.</div></details>

<details class="faq"><summary>JARVIS won't start — says "Already running"{{icon:add}}</summary><div class="faq-body">Lock file is stale from a previous crash. Delete the lock file in the repo root. Then check Task Manager → <code>python.exe</code> → kill any orphan JARVIS process.</div></details>

<details class="faq"><summary>Shutdown takes more than 30 seconds{{icon:add}}</summary><div class="faq-body">One service is stuck waiting. Each service has a 2.5s timeout — total wall-clock should be ~2.6s. If exceeding, check startup logs to identify which service is hanging. Common culprit: WhatsApp Baileys waiting for network close during teardown.</div></details>

<details class="faq"><summary>Zombie processes after crash{{icon:add}}</summary><div class="faq-body"><code>os._exit()</code> didn't run — likely a hard <code>kill -9</code> or <code>taskkill /F</code>. Orphaned children get reparented to <code>System</code> PID 4. Fix: in PowerShell, <code>Get-Process python | Stop-Process -Force</code>.</div></details>

<details class="faq"><summary>System tray icon doesn't appear{{icon:add}}</summary><div class="faq-body"><code>pystray</code> or <code>PIL</code> is missing. Install: <code>pip install pystray pillow</code>. Alternatively the tray library silently failed on non-Windows — tray is Windows-only.</div></details>

<details class="faq"><summary>Second JARVIS instance won't start{{icon:add}}</summary><div class="faq-body">Same as "Already running" above. Check Task Manager for orphan <code>python.exe</code>. If PID is gone but lock file is there, delete the lock manually.</div></details>
