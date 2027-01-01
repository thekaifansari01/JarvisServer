---
title: "Troubleshooting"
description: "JARVIS OS Agent v3.0 troubleshooting guide with jarvis doctor diagnostics, live isolated log commands, and an interactive decision tree covering startup, native launcher, voice, Live Vision, Screen Canvas, overlays, MCP, messaging, Android, and performance."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Troubleshooting {#troubleshooting}

Start every diagnosis with `jarvis doctor`, then narrow down specific services using isolated logs. For issues not listed here, [open an issue on GitHub](https://github.com/thekaifansari01/Jarvis-OS-Agent/issues).

:::info icon=terminal
**Start with `jarvis doctor` and live logs.** Run `jarvis doctor` for an instant Rich diagnostic table covering Python 3.11 64-bit, active PID, `Data\bin\jarvis.exe` freshness, Start Menu shortcut, auto-start, `.env` keys &amp; endpoint mismatches, mic/speaker, wake/VAD models, ports (`8000`, `8090`, `5556`, `5557`), Node/Baileys, MCP JSON validity, sessions, and `faulthandler.log`. For live streams, run `jarvis logs --follow --errors` (or open `http://127.0.0.1:8000` → **Live Logs**), or launch with `jarvis --verbose` / `jarvis --debug`.
:::

## Diagnostic decision tree {#trouble-tree}

Pick the symptom you are seeing to jump straight to the most likely cause and fix.

<div class="decision-tree">

  <details class="decision-node">
    <summary>
      {{icon:rocket_launch}}
      <span>JARVIS won't start or exits immediately</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong><code>jarvis</code> not recognized:</strong> Running <code>jarvis</code> returns "command not recognized".</div>
      <div class="decision-fix"><strong>Fix:</strong> Activate <code>.venv</code>, run <code>python SetupRegistry.py</code> from the repo root to rebuild <code>Data\bin\jarvis.exe</code> and refresh User PATH, then open a <strong>new</strong> terminal.</div>
      <div class="decision-symptom"><strong>Re-running <code>jarvis</code> closes right away:</strong> Single-instance Mutex detected an existing instance.</div>
      <div class="decision-fix"><strong>Fix:</strong> Expected behavior — re-launching wakes the existing tray/console window via <code>Local\JarvisOSAgent_Wake_*</code>. Check the active PID with <code>jarvis doctor</code>. Delete <code>.jarvis.lock</code> only if no <code>jarvis.exe</code> or <code>python.exe</code> process is running.</div>
      <div class="decision-symptom"><strong><code>ModuleNotFoundError</code> or DLL load failure:</strong> Missing package or Visual C++ runtime.</div>
      <div class="decision-fix"><strong>Fix:</strong> Activate <code>.venv</code> and run <code>pip install -r requirements.txt</code>. Install Microsoft Visual C++ Redistributable (x64) if C extensions fail to load.</div>
      <div class="decision-symptom"><strong>Standalone window paused on crash:</strong> Unexpected non-zero exit code.</div>
      <div class="decision-fix"><strong>Fix:</strong> Inspect <code>jarvis logs --errors</code> and <code>jarvis logs --source fault</code> (<code>Data/logs/faulthandler.log</code>). Run <code>jarvis doctor</code> to catch missing core API keys or Groq-key/OpenAI-URL mismatches.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:mic}}
      <span>Voice, wake word, or TTS not working</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>No wake word response:</strong> Saying "Jarvis" does nothing.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis doctor</code> and check the <code>Voice Models</code> row (<code>Azure (jarvis.table)</code> or <code>Vosk fallback</code>). Test instant capture anytime with <code>Ctrl+Shift+Space</code> (requires a detected microphone).</div>
      <div class="decision-symptom"><strong>STT popup stuck on "Listening...":</strong> No transcript arrives.</div>
      <div class="decision-fix"><strong>Fix:</strong> Confirm <code>DEEPGRAM_API_KEY</code> is set in <code>.env</code> (shared by Nova-3 STT and Flux TTS). Allow local UDP <code>5556</code> in Windows Firewall and inspect <code>jarvis logs --source stt --follow</code>.</div>
      <div class="decision-symptom"><strong>False triggers or clipped words:</strong> Background noise wakes or cuts off speech.</div>
      <div class="decision-fix"><strong>Fix:</strong> Tune <code>STT_VAD_START_THRESHOLD</code> (default <code>0.55</code>), <code>STT_VAD_WAKE_THRESHOLD</code> (<code>0.42</code>), <code>STT_MIN_CONFIDENCE</code> (<code>0.50</code>), and <code>STT_MIN_VOICED_S</code> (<code>0.14</code>), or train an offline Azure <code>.table</code> model at <code>Data/model/azure/jarvis.table</code>.</div>
      <div class="decision-symptom"><strong>No spoken audio or Deepgram Flux error:</strong> Silent replies.</div>
      <div class="decision-fix"><strong>Fix:</strong> Verify your default speaker via <code>jarvis doctor</code>. If <code>DEEPGRAM_API_KEY</code> is missing or hits quota, TTS automatically falls back to Edge-TTS (<code>EDGE_TTS_VOICE=hi-IN-MadhurNeural</code>).</div>
      <div class="decision-symptom"><strong>Audio died after PC sleep:</strong> Mic or speaker unresponsive after resume.</div>
      <div class="decision-fix"><strong>Fix:</strong> Wait ~5 seconds for <code>JarvisPowerMonitor</code> sleep/wake recovery to reinitialize audio. Inspect <code>jarvis logs --grep "resume"</code> if it stays offline.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:dashboard}}
      <span>Agent Panel, Typing Popup, or Input Popup issues</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>Clicking console X didn't close JARVIS:</strong> Window vanished but app still runs.</div>
      <div class="decision-fix"><strong>Fix:</strong> Expected in v3.0 — the close-to-tray hook hides JARVIS to the system tray. Right-click the tray icon and select <strong>Exit Jarvis</strong>, or press <code>Ctrl+C</code> inside the console.</div>
      <div class="decision-symptom"><strong>FastBrain replies don't open Typing Popup:</strong> Only a compact bar appears.</div>
      <div class="decision-fix"><strong>Fix:</strong> Expected in v3.0 — FastBrain uses the <code>48px</code> Stage 2 <code>FastHudPill</code>; the resident <code>TypingPopup</code> handles richer AgenticBrain responses.</div>
      <div class="decision-symptom"><strong>Panel missing or HITL card never shows:</strong> Commands run with no overlay.</div>
      <div class="decision-fix"><strong>Fix:</strong> Check ports <code>5556</code> and <code>5557</code> with <code>jarvis doctor</code> and inspect <code>jarvis logs --source panel</code>. Allow <code>python.exe</code> through Windows Defender Firewall.</div>
      <div class="decision-symptom"><strong><code>Ctrl+Shift+J</code> slow or doesn't trigger:</strong> Warm InputPopup daemon missing or hotkey conflict.</div>
      <div class="decision-fix"><strong>Fix:</strong> Check <code>jarvis logs --grep "InputPopup"</code> and <code>jarvis logs --warnings</code> for hotkey registration conflicts with other apps.</div>
      <div class="decision-symptom"><strong>Panel crashed on local image or shows garbled Hindi:</strong> Crash or missing glyphs.</div>
      <div class="decision-fix"><strong>Fix:</strong> v3.0 fixes the Qt re-entrant document crash on local images; check <code>jarvis logs --source fault</code> for any native trace. Verify <code>english.ttf</code>, <code>devangri.ttf</code>, and <code>code.ttf</code> exist in <code>Data/fonts/</code>.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:palette}}
      <span>Live Vision, GUI Automation &amp; Screen Canvas</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>Live Vision says configured model lacks vision:</strong> Refuses screen Q&amp;A.</div>
      <div class="decision-fix"><strong>Fix:</strong> Live Vision locks strictly to your configured <code>FAST_BRAIN_MODEL</code> with no hardcoded override. Set a vision-capable model in <code>.env</code> and restart JARVIS.</div>
      <div class="decision-symptom"><strong>GUI automation stopped unexpectedly:</strong> Returns <code>[GUI_ABORTED]</code> or <code>[SAFETY_BRAKE]</code>.</div>
      <div class="decision-fix"><strong>Fix:</strong> Moving the mouse or pressing <code>Esc</code> aborts automation by design. High-stakes buttons (Delete, Uninstall, Format, Send, Pay, Logout) pause behind <code>[SAFETY_BRAKE]</code> until confirmed via <code>ask_user</code>.</div>
      <div class="decision-symptom"><strong>Custom SVG blank on Screen Canvas:</strong> Missing diagram or rejected markup.</div>
      <div class="decision-fix"><strong>Fix:</strong> Screen Canvas uses Qt SVG 1.2 Tiny — avoid <code>&lt;style&gt;</code>, <code>&lt;marker&gt;</code>, <code>&lt;filter&gt;</code>, and <code>rgba()</code> colors. See <a href="/documentation/screen-canvas#canvas-svg-rules">Screen Canvas SVG Rules</a> or let AgenticBrain render a dark transparent PNG via <code>run_python_code</code>.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:extension}}
      <span>MCP tools not appearing</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>Zero MCP tools or invalid JSON:</strong> No <code>mcp__*</code> tools loaded.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis doctor</code> to validate <code>Data/mcp_servers.json</code> and run <code>jarvis mcp list</code>. Note <code>mcp</code> is already included in <code>requirements.txt</code>.</div>
      <div class="decision-symptom"><strong>First-run timeout or "Connection closed":</strong> Server exits while downloading packages.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis mcp test &lt;name&gt; --timeout 180</code> to view live initialization output (activity-aware startup allows up to 300s for <code>npx</code>/<code>uvx</code> downloads). Verify Node.js 18+ is installed.</div>
      <div class="decision-symptom"><strong>Server dropped after sleep/wake:</strong> Tools stop responding after resume.</div>
      <div class="decision-fix"><strong>Fix:</strong> <code>BackgroundServices.recover_after_sleep()</code> automatically triggers <code>mcp_manager.recover()</code>. Re-check with <code>jarvis logs --grep "MCP"</code> or toggle with <code>jarvis mcp disable/enable &lt;name&gt;</code>.</div>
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
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis doctor</code> to check <code>Node / Baileys</code>. Re-run <code>npm install</code> inside <code>tools/Messanger/whatsapp/BaileysServer</code>, ensure port <code>3000</code> is free, and inspect <code>jarvis logs --source baileys</code>.</div>
      <div class="decision-symptom"><strong>Telegram Remote Bot unresponsive:</strong> Messages get no reply.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis bot --status</code> to confirm your numeric <code>allowed_chat_id</code> matches your account. If unconfigured, stop JARVIS and run <code>jarvis bot --activate</code>.</div>
      <div class="decision-symptom"><strong>Unused service warnings:</strong> Trying to disable an integration cleanly.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis logout --&lt;service&gt;</code> while JARVIS is stopped. Listeners only boot when session credentials exist.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:mail}}
      <span>Gmail / Email issues</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>IMAP or SMTP authentication failed:</strong> Regular Google password is rejected.</div>
      <div class="decision-fix"><strong>Fix:</strong> Enable 2-Step Verification on your Google Account, generate a 16-character App Password at <code>myaccount.google.com/apppasswords</code>, stop JARVIS, and run <code>jarvis login --mail</code>.</div>
      <div class="decision-symptom"><strong>Legacy OAuth token detected:</strong> Upgraded from an older OAuth-based release.</div>
      <div class="decision-fix"><strong>Fix:</strong> Run <code>jarvis logout --mail</code> followed by <code>jarvis login --mail</code> to switch to IMAP/SMTP App Password.</div>
      <div class="decision-symptom"><strong>Proactive email alerts silent:</strong> Incoming emails aren't announced.</div>
      <div class="decision-fix"><strong>Fix:</strong> Confirm IMAP is enabled in Gmail, <code>Data/SessionCookies/token.enc</code> exists, and <code>PROACTIVE_API_KEY</code> is set. Only new unread mail arriving after startup is evaluated.</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:phone_android}}
      <span>Android / Mobile Bridge issues</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>Pairing times out or IP change breaks reconnect:</strong> Firewall blocking bridge or discovery.</div>
      <div class="decision-fix"><strong>Fix:</strong> Put both devices on the same WiFi, choose your WiFi LAN IP in the Portal dropdown, and allow inbound TCP <code>8090</code> and UDP <code>8091</code> (or adjusted <code>JARVIS_MOBILE_PORT</code>) in Windows Defender Firewall.</div>
      <div class="decision-symptom"><strong>HTTP 401 Unauthorized:</strong> Stale pairing token on phone.</div>
      <div class="decision-fix"><strong>Fix:</strong> Re-scan the latest QR / pairing command from Unified Portal → Mobile Bridge so <code>~/.jarvis_bridge.py</code> picks up the current <code>X-Jarvis-Token</code>.</div>
      <div class="decision-symptom"><strong>SMS, Call Logs, Contacts, or Open File fails:</strong> Play Store build or missing permissions.</div>
      <div class="decision-fix"><strong>Fix:</strong> Install Termux and Termux:API from <strong>F-Droid</strong>, run <code>pkg install termux-api</code> and <code>termux-setup-storage</code>, and grant <em>Display over other apps</em> on Android 10+.</div>
      <div class="decision-symptom"><strong>Bridge shows Down in Portal:</strong> Port busy or subprocess crashed.</div>
      <div class="decision-fix"><strong>Fix:</strong> Check port <code>:8090</code> in <code>jarvis doctor</code> and inspect <code>jarvis logs --source mobile</code> (<code>Data/logs/mobile_bridge.log</code>).</div>
    </div>
  </details>

  <details class="decision-node">
    <summary>
      {{icon:speed}}
      <span>Performance, billing errors, or slow responses</span>
      {{icon:expand_more}}
    </summary>
    <div class="decision-body">
      <div class="decision-symptom"><strong>Responses suddenly stall or switch provider:</strong> Rate limits or HTTP <code>402</code> billing error.</div>
      <div class="decision-fix"><strong>Fix:</strong> Inspect <code>jarvis logs --warnings</code>. v3.0 places providers hitting HTTP <code>402</code> / billing errors into cooldown and fails over to <code>FALLBACK_*</code> automatically. Verify all base URLs end with <code>/v1</code>.</div>
      <div class="decision-symptom"><strong>Slow simple commands:</strong> OS toggles waiting on an LLM.</div>
      <div class="decision-fix"><strong>Fix:</strong> Keep <code>FAST_LOCAL_REFLEX_ENABLED=true</code> and <code>FAST_PREWARM_ENABLED=true</code> in <code>.env</code> so volume, brightness, app open/close, and canvas clears execute locally with zero LLM latency.</div>
      <div class="decision-symptom"><strong>Long CPU spike on cold start:</strong> Initial embedding/model load.</div>
      <div class="decision-fix"><strong>Fix:</strong> Expected while CPU-only <code>BAAI/bge-small-en-v1.5</code>, Silero ONNX VAD, and RapidOCR initialize. Log out of unused services to lighten startup.</div>
    </div>
  </details>

</div>

## ModuleNotFoundError on startup {#trouble-modules}

Activate the project's virtual environment and sync packages from `requirements.txt`:

```powershell title="terminal"
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Wake word not working {#trouble-wake}

Run `jarvis doctor` to verify both microphone detection and wake/VAD model status:

- **Azure (offline):** `Data/model/azure/jarvis.table`
- **Vosk fallback:** `Data/model/vosk-model-small/` (auto-downloads on first run)
- **Silero VAD:** `Data/model/vad/silero_vad.onnx` (auto-downloads on first run; falls back to WebRTC VAD)

If no microphone is detected, JARVIS automatically runs in text-only mode via `Ctrl+Shift+J`.

## WhatsApp won't start {#trouble-whatsapp}

1. **Verify Node.js 18+** with `node --version`.
2. **Install bridge dependencies:** `cd tools/Messanger/whatsapp/BaileysServer && npm install`.
3. **Inspect logs:** `jarvis logs --source baileys` and verify port `3000` is free.

## MCP tools not appearing {#trouble-mcp}

<ol class="steps">
  <li><strong>Run <code>jarvis doctor</code></strong> to verify <code>Data/mcp_servers.json</code> is valid JSON and check enabled server count.</li>
  <li><strong>Confirm active entries</strong> with <code>jarvis mcp list</code> (remember <code>mcp</code> is already bundled in <code>requirements.txt</code>).</li>
  <li><strong>Inspect startup logs</strong> via <code>jarvis logs --grep "MCP"</code> for <code>MCP: ready with N tools</code>.</li>
</ol>

## MCP server logs "Connection closed" {#trouble-mcp-win}

Test the server directly with live stdout/stderr timestamps (up to `300s` activity-aware timeout for first-run package downloads):

```powershell title="terminal"
jarvis mcp test everything --timeout 180
```

## RAG indexer stuck {#trouble-rag}

Check `jarvis logs --grep "permission_denied"` or reduce scope in the Unified Portal's **Filters** tab. Legacy Windows junctions and build folders (`node_modules`, `.git`, `.venv`) are skipped automatically.

## Primary provider keeps failing {#trouble-providers}

- Run `jarvis doctor` to catch missing keys or Groq `gsk_` keys paired with OpenAI URLs.
- Verify `PRIMARY_BASE_URL`, `FALLBACK_BASE_URL`, and `FAST_BRAIN_ENDPOINT` all end with `/v1`.
- Confirm each model ID exists on the configured endpoint.
- Check `jarvis logs --warnings` for HTTP `402` billing cooldowns or failover notices.

## Live correction is ignored {#trouble-correction}

Live mid-execution feedback applies only to **AgenticBrain** tasks. When **FastBrain** is active, extra commands queue into the FIFO **Fast Chain** (up to 8 steps) instead of interrupting a multi-step plan.

## Portal won't open {#trouble-dashboard}

The Unified Portal serves at `http://127.0.0.1:8000` and aggregates the Indexer Dashboard (internal backend port `8080` default) and Mobile Bridge (`8090` via `JARVIS_MOBILE_PORT`). Run `jarvis doctor` to check `:8000` and `:8090`, then inspect `jarvis logs --source portal` (`Data/logs/portal.log`) and `jarvis logs --source mobile`.