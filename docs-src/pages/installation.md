---
title: "Installation"
description: "Complete v3.0 installation walkthrough for Windows: 1-click installer, manual Python 3.11 venv setup, WhatsApp Baileys bridge, native jarvis.exe launcher, Start Menu shortcut, and verification with jarvis doctor."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Installation {#installation}

Two paths: the 1-click automated PowerShell installer (recommended for most users), or manual setup (for custom directories, offline environments, or troubleshooting).

## One-command installer (Recommended) {#install-oneliner}

Run this single command from PowerShell (no admin rights required). It installs missing prerequisites, sets up the Python 3.11 environment and WhatsApp bridge, configures `.env`, and compiles the native `jarvis.exe` launcher.

<div class="code-tabs install-trust-tabs" data-widget="install-tabs">
  <div class="code-tabs-header" role="tablist" aria-label="Installation methods">
    <button type="button" class="code-tab active" role="tab" aria-selected="true">1-Click PowerShell</button>
    <button type="button" class="code-tab" role="tab" aria-selected="false">Inspect &amp; Verify SHA-256</button>
    <button type="button" class="code-tab" role="tab" aria-selected="false">Manual Git Clone</button>
    <button type="button" class="code-tabs-copy">Copy</button>
  </div>
  <div class="code-tab-panel active">
<pre><code>Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; &amp; ([scriptblock]::Create((Invoke-RestMethod -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/install.ps1')))</code></pre>
  </div>
  <div class="code-tab-panel">
<pre><code>Invoke-WebRequest -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/install.ps1' -OutFile 'install.ps1'
Invoke-WebRequest -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/checksums.txt' -OutFile 'checksums.txt'
Get-FileHash .\install.ps1 -Algorithm SHA256
Get-Content .\checksums.txt
notepad .\install.ps1
powershell -ExecutionPolicy Bypass -File .\install.ps1</code></pre>
  </div>
  <div class="code-tab-panel">
<pre><code>git clone https://github.com/thekaifansari01/Jarvis-OS-Agent.git
cd Jarvis-OS-Agent
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python SetupRegistry.py</code></pre>
  </div>
</div>

:::info icon=info
**First run takes 5–10 minutes.** Windows may show a UAC prompt if the Visual C++ Redistributable (x64) needs installing — accept it and restart Windows after setup if prompted. Re-running the installer is safe and updates in place.
:::

## What the installer does {#install-what-it-does}

The `install.ps1` script runs 7 automated stages:

1. **System prerequisites** — checks Git (via winget if missing), Microsoft Visual C++ Redistributable x64 (direct download + winget fallback), 64-bit Python 3.11 (auto-installs 3.11.4 if missing), and portable user-scope Node.js 18+ (extracted into `%LOCALAPPDATA%\Programs\nodejs` without admin rights, configuring user-scope npm prefix and cache).
2. **Repository sync** — stops any running JARVIS processes, then clones into `%USERPROFILE%\Jarvis-OS-Agent` or pulls latest changes if already present while preserving local edits.
3. **Virtual environment** — creates (or repairs) an isolated 64-bit Python 3.11 `.venv`.
4. **Python packages** — upgrades `pip`, `setuptools`, and `wheel`, then installs `requirements.txt` with CPU-optimized PyTorch 2.8.0 (`mcp`, `rapidocr_onnxruntime`, `uiautomation`, `onnxruntime`, `deepgram-sdk`, `edge-tts`, `PyQt5`, `chromadb`, and more).
5. **WhatsApp bridge** — installs Node.js dependencies inside `tools\Messanger\whatsapp\BaileysServer`.
6. **Interactive `.env` setup** — initializes `.env` from `.env.example` (preserving existing keys on re-runs), walks through Fast Brain, Semantic Router, LTM Extraction, Proactive Agent, Agentic Primary/Fallback, optional Image Gen, optional Gemini + Tavily, Deepgram Nova-3 STT + Flux TTS, and optional Telegram, and flags common key/endpoint mismatches (such as a Groq `gsk_` key paired with an OpenAI URL).
7. **Native launcher & CLI registration** — runs `SetupRegistry.py --non-interactive` to register `jarvis://`, compile the icon-embedded native `Data\bin\jarvis.exe` launcher via Windows .NET Framework `csc.exe` (falling back to a pip stub only if `csc.exe` is unavailable), prepend `Data\bin` to your user PATH, register Windows App Paths, create the `Jarvis.lnk` Start Menu shortcut, initialize `.jarvis_state.json`, and optionally enable silent tray auto-start on login.

:::success icon=check_circle
**Safe to re-run.** Existing `.env` files, memory stores, indexed folders, and MCP configs are preserved. Incomplete non-git folders at `%USERPROFILE%\Jarvis-OS-Agent` are safely moved to a timestamped backup folder before cloning.
:::

## Manual installation (Advanced) {#install-manual}

Use this if you want a custom directory, are troubleshooting, or prefer running each step yourself. Prerequisites: **Git**, **64-bit Python 3.11** with `pip`, **Visual C++ Redistributable (x64)**, and **Node.js 18+** with `npm` on PATH.

### 1. Clone the repository {#install-clone}

```powershell title="terminal"
git clone [https://github.com/thekaifansari01/Jarvis-OS-Agent.git](https://github.com/thekaifansari01/Jarvis-OS-Agent.git)
cd Jarvis-OS-Agent
2. Create virtual environment {#install-venv}
Always isolate JARVIS dependencies in a dedicated virtual environment so they do not conflict with global Python packages.

python -m venv .venv
.\.venv\Scripts\Activate.ps1
:::warning icon=warning
If PowerShell blocks activation, run Set-ExecutionPolicy -Scope CurrentUser RemoteSigned and retry.
:::

3. Install Python packages {#install-python}
python -m pip install --upgrade pip setuptools wheel
pip install -r requirements.txt
requirements.txt installs all core and optional runtime packages including mcp, CPU-optimized PyTorch 2.8.0, PyQt5, rapidocr_onnxruntime, uiautomation, deepgram-sdk, edge-tts, sentence-transformers, chromadb, and rank-bm25.

4. Install WhatsApp bridge {#install-whatsapp}
Skip this step if you do not plan to use WhatsApp integration.

cd tools/Messanger/whatsapp/BaileysServer
npm install
cd ../../../..
5. Register global CLI & native launcher {#install-register}
Copy .env.example to .env, configure your API keys, and run SetupRegistry.py with .venv active:

Copy-Item .env.example .env
python SetupRegistry.py
This compiles Data\bin\jarvis.exe with the embedded JARVIS icon, registers the jarvis:// URL protocol and App Paths, creates the Start Menu shortcut, and updates your user PATH.

Verify installation {#install-verify}
Open a new terminal window (existing terminals keep the old PATH) and run both checks:

jarvis --help
jarvis doctor
jarvis doctor inspects Python 3.11 64-bit, Data\bin\jarvis.exe freshness, Start Menu shortcut, auto-start status, .env keys, endpoint mismatches, microphone/speaker availability, wake/VAD models, ports (8000, 8090, 5556, 5557), Node/Baileys, MCP JSON validity, logged-in sessions, and faulthandler.log.

If jarvis is not recognized, open a fresh terminal window or check Troubleshooting.

Enable MCP (optional) {#install-mcp}
Data/mcp_servers.json is automatically created on first launch. Add external MCP tool servers live with jarvis mcp add or edit the JSON directly — see MCP Servers.

Updating JARVIS {#install-update}
Keep JARVIS current using either method. Updates automatically back up .env, Data/jarvis_memory, Data/jarvis_indexer, Data/mcp_servers.json, and Data/SessionCookies into %LOCALAPPDATA%\Jarvis\Backups\, merge any new keys from .env.example, and refresh the native launcher when outdated.

Option 1 — CLI (recommended) {#install-update-cli}
jarvis update
Common flags: jarvis update --check, jarvis update --channel stable|edge|pinned, jarvis update --rollback, and jarvis update --force.

Option 2 — PowerShell one-liner {#install-update-ps}
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri '[https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1](https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1)')))
Use this if the CLI command is broken or unregistered. Full guide: Update & Rollback.