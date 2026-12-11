> Source: https://jarvis-os-agent.vercel.app/documentation/installation
> Updated: 2026-12-11

# Installation
Two paths: the 1-click auto-installer (recommended for most users), or manual setup (for custom paths, offline installs, or troubleshooting).

## One-command installer (Recommended)
**This is the fastest and recommended path.** Run this single command from PowerShell — it handles every dependency automatically, including installing Git, Python 3.11, and Node.js via winget if missing.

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
Get-FileHash .install.ps1 -Algorithm SHA256
Get-Content .checksums.txt
notepad .install.ps1
powershell -ExecutionPolicy Bypass -File .install.ps1</code></pre>
  </div>
  <div class="code-tab-panel">
<pre><code>git clone https://github.com/thekaifansari01/Jarvis-OS-Agent.git
cd Jarvis-OS-Agent
python -m venv .venv
..venvScriptsActivate.ps1
pip install --upgrade pip
pip install -r requirements.txt
pip install mcp
python SetupRegistry.py</code></pre>
  </div>
</div>

> [!INFO]
> **First run takes 5–10 minutes.** Windows may show a UAC prompt for the Visual C++ Redistributable — accept it. Subsequent re-runs are near-instant and safe to execute (the installer updates in place without wiping your data).

## What the installer does
- **Prerequisites** — auto-installs Git, Python 3.11, Node.js, and the Visual C++ Redistributable via winget if missing (falls back to direct downloads)
- **Repository** — clones to `%USERPROFILE%\Jarvis-OS-Agent`, or updates in place if already present
- **Python environment** — creates `.venv` with Python 3.11 and installs ~40 packages including CPU-optimized PyTorch
- **WhatsApp bridge** — installs the Node.js Baileys bridge dependencies
- **Configuration** — copies `.env.example` to `.env` and interactively prompts for API keys
- **Global CLI** — registers the `jarvis` command via `SetupRegistry.py` and adds `.venv\Scripts` to your user PATH

> [!SUCCESS]
> **Safe to re-run.** The installer detects existing installs and updates in place without wiping your `.env`, memory graph, or MCP config.

## Manual installation (Advanced)
Use this only if you need a custom install path, are offline, or the 1-click installer failed. Steps below assume you already have **Git**, **Python 3.10+** with `pip`, and **Node.js 18+** with `npm` installed and on PATH.

### 1. Clone the repository
```text
git clone https://github.com/thekaifansari01/Jarvis-OS-Agent.git
cd Jarvis-OS-Agent
```

### 2. Create virtual environment
JARVIS installs ~40 Python packages. Always use a virtual environment to avoid conflicts with your global Python.

```text
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

> [!WARNING]
> If PowerShell blocks the activation script, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in an elevated terminal.

### 3. Install Python packages
```text
pip install --upgrade pip
pip install -r requirements.txt
pip install mcp
```

This installs the core runtime plus optional dependencies like Flask (RAG dashboard), psutil (PC monitoring), and Pillow (vision).

### 4. Install WhatsApp bridge
The WhatsApp integration is powered by a Node.js server using Baileys. Skip this step if you don't need WhatsApp.

```text
cd tools/Messanger/whatsapp/BaileysServer
npm install
cd ../../../..
```

### 5. Register global CLI
This makes the `jarvis` command available system-wide. Run it from the repo root with the virtual environment active:

```text
python SetupRegistry.py
```

## Verify installation
Whether you used the 1-click installer or manual steps, open a **new** terminal (existing terminals won't have the updated PATH) and run:

```text
jarvis --help
```

You should see the full CLI help with all available commands. If you see "jarvis is not recognized", close and reopen the terminal, or check [Troubleshooting](/documentation/troubleshooting).

## Enable MCP (optional)
To add external tools via the Model Context Protocol, create `Data/mcp_servers.json`. See the [MCP section](/documentation/mcp) for full details.

## Updating JARVIS
Once installed, keep JARVIS current in one of two ways. Both fetch the latest release from GitHub, back up your `.env`, memory graph, indexer data, and MCP config to the Desktop, then update in place.

### Option 1 — CLI (recommended)
```text
jarvis update
```

Variants: `jarvis update --check` (status only, no changes), `jarvis update --channel edge` (switch channels), `jarvis update --rollback` (restore last working version).

### Option 2 — PowerShell one-liner
```text
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1')))
```

Run this if the CLI is broken or you have not yet registered `jarvis`. Full details: [Update & Rollback](/documentation/update).
