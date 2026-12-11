---
title: "Troubleshooting"
description: "JARVIS troubleshooting guide with interactive diagnostic decision tree covering startup issues, voice problems, Agent Panel, MCP servers, WhatsApp, Telegram, and performance tuning."
updated: "2026-12-09"
published: "2026-11-01"
proficiency: "Beginner"
---
# Troubleshooting {#troubleshooting}

Common issues and their fixes. For anything not listed here, [open an issue on GitHub](https://github.com/thekaifansari01/Jarvis-OS-Agent/issues).

:::info icon=terminal
**Start with live logs.** Run `jarvis logs --follow --errors` in a second terminal (or open `http://127.0.0.1:8000` → **Live Logs**) to inspect `Data/logs/jarvis.log`, `mobile_bridge.log`, `portal.log`, `baileys.log`, `agent_panel.log`, `stt_popup.log`, and `faulthandler.log` in real time. For deeper run-time tracing, launch with `jarvis --verbose` or `jarvis --debug`.
:::

## Diagnostic decision tree {#trouble-tree}

Start with the symptom you're seeing. Each branch shows the most common cause and the fix.

<div class="decision-tree">

          <details class="decision-node">
            <summary>
              {{icon:rocket_launch}}
              <span>JARVIS won't start</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>Python not found:</strong> Running <code>jarvis</code> returns "command not recognized".</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>python SetupRegistry.py</code> from the repo root with virtual environment active. Then open a <strong>new</strong> terminal.</div>
              <div class="decision-symptom"><strong>ModuleNotFoundError:</strong> Missing dependency.</div>
              <div class="decision-fix"><strong>Fix:</strong> Activate venv, then <code>pip install -r requirements.txt</code>.</div>
              <div class="decision-symptom"><strong>"Already running":</strong> Lock file is stale from a previous crash.</div>
              <div class="decision-fix"><strong>Fix:</strong> Delete the lock file in repo root. Check Task Manager for orphan <code>python.exe</code>.</div>
              <div class="decision-symptom"><strong>Instantly closes:</strong> Some DLL or C extension failed to load.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run from PowerShell directly (not via .bat) to see the error. Most common cause: missing Visual C++ Redistributable.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:mic}}
              <span>Voice not working</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>No wake word response:</strong> Saying "Jarvis" does nothing.</div>
              <div class="decision-fix"><strong>Fix:</strong> Check startup logs for <code>Azure keyword recognition started</code> or <code>Vosk initialized</code>. If neither, no wake model is present. Install one at <code>Data/model/azure/jarvis.table</code> OR <code>Data/model/vosk-model-small/</code>.</div>
              <div class="decision-symptom"><strong>Wake fires but no transcription:</strong> STT popup shows "Listening..." forever.</div>
              <div class="decision-fix"><strong>Fix:</strong> Verify <code>DEEPGRAM_API_KEY</code> in <code>.env</code>. Check UDP port 5556 not blocked by firewall.</div>
              <div class="decision-symptom"><strong>High false wake triggers:</strong> JARVIS triggers on random words.</div>
              <div class="decision-fix"><strong>Fix:</strong> Vosk fallback is ~66% accurate. Build an Azure Custom Keyword model for 97%+ accuracy (see Voice Setup).</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:dashboard}}
              <span>Agent Panel not appearing</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>Command runs but no panel:</strong> Response works, no floating UI.</div>
              <div class="decision-fix"><strong>Fix:</strong> Check startup log for <code>ZmqListener loop error</code>. Verify ports 5555–5557 not firewalled. Whitelist <code>python.exe</code> in Windows Defender.</div>
              <div class="decision-symptom"><strong>Panel shows stale "Step 03":</strong> Frozen mid-loop.</div>
              <div class="decision-fix"><strong>Fix:</strong> Agent likely crashed. Restart JARVIS. Panel resets on next status update.</div>
              <div class="decision-symptom"><strong>Text unreadable:</strong> Thought stream shows boxes or garbled.</div>
              <div class="decision-fix"><strong>Fix:</strong> Missing fonts. Ensure <code>english.ttf</code>, <code>devangri.ttf</code>, <code>code.ttf</code> exist in <code>Data/fonts/</code>.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:extension}}
              <span>MCP tools not appearing</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>Zero MCP tools:</strong> No <code>mcp__*</code> functions in agent's tool list.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis mcp list</code>. Confirm <code>pip install mcp</code> succeeded. Check <code>Data/mcp_servers.json</code> is valid JSON.</div>
              <div class="decision-symptom"><strong>"Connection closed" in logs:</strong> Server crashes on startup.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis mcp test &lt;name&gt;</code> to see exact <code>stderr</code>. Verify Node.js 18+ (24+ for latest servers).</div>
              <div class="decision-symptom"><strong>Tools appear then disappear:</strong> Server unstable mid-session.</div>
              <div class="decision-fix"><strong>Fix:</strong> Check <code>MCPWatcher</code> logs. MCP client auto-reconnects once; if it keeps failing, the server has a bug.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:chat}}
              <span>WhatsApp / Telegram issues</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>WhatsApp won't connect:</strong> Baileys subprocess exits immediately.</div>
              <div class="decision-fix"><strong>Fix:</strong> Verify Node.js 18+. Run <code>npm install</code> inside <code>tools/Messanger/whatsapp/BaileysServer</code>. Port 3000 must be free.</div>
              <div class="decision-symptom"><strong>Telegram bot unresponsive:</strong> Messages to bot get no reply.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis bot --status</code>. If unconfigured, run <code>jarvis bot --activate</code> with JARVIS off.</div>
              <div class="decision-symptom"><strong>Login popups on every boot:</strong> Annoying QR prompts.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis logout --service</code> for unused integrations. Listeners only start if credentials exist.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:mail}}
              <span>Gmail / Email issues</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>IMAP or SMTP authentication failed:</strong> Regular Google account password is rejected.</div>
              <div class="decision-fix"><strong>Fix:</strong> Enable 2-Step Verification on Google Account, generate a 16-character App Password at <code>myaccount.google.com/apppasswords</code>, stop JARVIS, and run <code>jarvis login --mail</code>.</div>
              <div class="decision-symptom"><strong>Legacy OAuth token detected:</strong> Upgraded from an older OAuth-based release.</div>
              <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis logout --mail</code> followed by <code>jarvis login --mail</code> to switch to IMAP/SMTP App Password.</div>
              <div class="decision-symptom"><strong>Proactive email alerts not firing:</strong> Incoming mail does not show up.</div>
              <div class="decision-fix"><strong>Fix:</strong> Confirm IMAP access is enabled in Gmail settings and verify <code>Data/SessionCookies/token.enc</code> exists. Only new unread emails arriving after startup trigger proactive events.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:phone_android}}
              <span>Android / Mobile Bridge issues</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>Termux pairing times out or fails to reconnect after IP change:</strong> Firewall blocking TCP 8090 or UDP 8091.</div>
              <div class="decision-fix"><strong>Fix:</strong> Confirm both devices are on the same WiFi, pick your WiFi LAN IP in the Unified Portal dropdown and click Refresh, and allow inbound TCP <code>8090</code> + UDP <code>8091</code> in Windows Defender Firewall.</div>
              <div class="decision-symptom"><strong>HTTP 401 Unauthorized on Mobile Bridge:</strong> Pairing token rotated or old Termux script running.</div>
              <div class="decision-fix"><strong>Fix:</strong> Re-run the latest QR / pairing command from Unified Portal → Mobile Bridge so <code>~/.jarvis_bridge.py</code> picks up the current <code>X-Jarvis-Token</code>.</div>
              <div class="decision-symptom"><strong>SMS, Call Logs, Contacts, or Open File fails on phone:</strong> Play Store build or missing Android permissions.</div>
              <div class="decision-fix"><strong>Fix:</strong> Install Termux and Termux:API from <strong>F-Droid</strong> (not Play Store), run <code>pkg install termux-api</code> and <code>termux-setup-storage</code>, and grant <em>Display over other apps</em> if <code>open_on_phone</code> doesn't open while minimized.</div>
              <div class="decision-symptom"><strong>Mobile Bridge shows Down in portal:</strong> Server crashed or port 8090 is busy.</div>
              <div class="decision-fix"><strong>Fix:</strong> Inspect <code>Data/logs/mobile_bridge.log</code> for bind or startup errors.</div>
            </div>
          </details>

          <details class="decision-node">
            <summary>
              {{icon:speed}}
              <span>Performance / slow responses</span>
              {{icon:expand_more}}
            </summary>
            <div class="decision-body">
              <div class="decision-symptom"><strong>Every reply takes 30+ seconds:</strong> Timeouts on every command.</div>
              <div class="decision-fix"><strong>Fix:</strong> Check provider status page. Verify <code>PRIMARY_BASE_URL</code> ends with <code>/v1</code>. FastBrain should respond under 2s — if not, it's a network issue.</div>
              <div class="decision-symptom"><strong>Cold start is 60+ seconds:</strong> Every reboot is slow.</div>
              <div class="decision-fix"><strong>Fix:</strong> That's the embedding model load (~14s) + service boots. Disable unused integrations via <code>jarvis logout --service</code> to reduce boot time.</div>
              <div class="decision-symptom"><strong>CPU pegged at 100%:</strong> System feels sluggish.</div>
              <div class="decision-fix"><strong>Fix:</strong> Long agentic runs (8+ min reasoning) hog a core. Use FastBrain for quick commands. On 4GB RAM hardware, this is expected.</div>
            </div>
          </details>

        </div>

## ModuleNotFoundError on startup {#trouble-modules}

Your virtual environment isn't active, or dependencies are missing:

```text title="terminal"
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Wake word not working {#trouble-wake}

JARVIS requires at least one wake-word model:

- Azure: `Data/model/azure/jarvis.table`
- Vosk: `Data/model/vosk-model-small/` (auto-downloads on first run)

If both are missing, JARVIS boots with voice disabled — no crash, just text mode via `Ctrl+Shift+J`.

## WhatsApp won't start {#trouble-whatsapp}

1. **Verify Node.js 18+** — run `node --version`.
2. **Reinstall the bridge** — `cd tools/Messanger/whatsapp/BaileysServer && npm install`.
3. **Check port 3000** — if busy, kill the process or change the port.

## MCP tools not appearing {#trouble-mcp}

<ol class="steps">
          <li><strong>Confirm <code>pip install mcp</code></strong> succeeded.</li>
          <li><strong>Verify <code>Data/mcp_servers.json</code></strong> exists and is valid JSON. Check with:
            <div class="code-block">
              <div class="code-block-header">
                <span class="code-block-lang">{{icon:terminal}}powershell</span>
                <button type="button" class="code-copy" data-copy-target>Copy</button>
              </div>
<pre><code>python -c <span class="code-str">"import json; json.load(open('Data/mcp_servers.json'))"</span></code></pre>
            </div>
          </li>
          <li><strong>Check startup logs</strong> for <code>MCP: ready with N tools</code>.</li>
        </ol>

## MCP server logs "Connection closed" {#trouble-mcp-win}

Run `jarvis mcp test <name>` to inspect the exact `stderr` output from the server:

```text title="terminal"
jarvis mcp test everything
```

## RAG indexer stuck {#trouble-rag}

If indexing hangs on a folder, check startup logs for `permission_denied=N`. Windows legacy junctions (My Music, My Pictures) are auto-skipped. Reduce scope via the dashboard filters.

## Primary provider keeps failing {#trouble-providers}

- Verify `PRIMARY_BASE_URL` ends with `/v1`.
- Check `PRIMARY_API_KEY` is valid (not expired).
- Confirm model name exists at that provider.
- JARVIS auto-falls back to `FALLBACK_*` if primary fails — check logs for confirmation.

## Live correction is ignored {#trouble-correction}

Live correction only works in **AgenticBrain** mode. FastBrain is stateless and doesn't support mid-run re-planning. Check the router decision at the top of any log — you'll see `Decision -> AGENTIC` when the agentic loop is active.

## Portal won't open {#trouble-dashboard}

The Unified Portal at `http://127.0.0.1:8000` needs both the Indexer Dashboard (Flask, port 8080) and Mobile Bridge (FastAPI, port 8090) alive. Verify all three Python dependencies:

```text title="terminal"
pip install flask fastapi uvicorn httpx jinja2
```

If ports `8000`, `8080`, or `8090` are busy, JARVIS auto-shifts them (8080→8081–8095). Check startup logs for actual ports. Symptom of only one backend being down: portal loads, but one status pill shows **Down** and its tab shows an offline overlay.
