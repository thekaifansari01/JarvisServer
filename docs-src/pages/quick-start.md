---
title: "Quick Start"
description: "Get JARVIS OS Agent v3.0 running on Windows in minutes with the 1-click PowerShell installer, native jarvis.exe launcher, interactive API setup, and instant voice/text hotkeys."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Quick Start {#quick-start}

Get JARVIS running quickly with the 1-click automated installer. It verifies or installs Git, Visual C++ Redistributable (x64), 64-bit Python 3.11, and portable user-scope Node.js, sets up `.venv` and the WhatsApp bridge, prompts for your API keys, compiles the native `jarvis.exe` launcher, and adds a Start Menu shortcut.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Windows 10 or 11 (x64)</strong></li>
      <li><strong>PowerShell</strong> (no admin required; UAC may prompt only if VC++ x64 is missing)</li>
      <li><strong>~2 GB free disk</strong> for dependencies and local embedding/VAD models</li>
      <li><strong>Internet connection</strong> for initial download</li>
      <li><strong>At least one OpenAI-compatible LLM API key</strong> (Groq, OpenRouter, Gemini, OpenAI, or local Ollama)</li>
      <li><strong>Optional:</strong> One <code>DEEPGRAM_API_KEY</code> for both Nova-3 STT and 48kHz Flux TTS</li>
    </ul>
  </div>
</div>

## 1-Click Install (Recommended) {#quick-install}

Run this single command from PowerShell. The installer clones the repository to `%USERPROFILE%\Jarvis-OS-Agent`, creates an isolated Python 3.11 environment, configures `.env` interactively, compiles `Data\bin\jarvis.exe`, and registers the global `jarvis` command.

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
**First run takes 5–10 minutes.** The installer downloads CPU-optimized PyTorch 2.8.0, Python dependencies (including `mcp`), Node packages for the WhatsApp bridge, and local model assets on first use. Re-running the installer is safe and keeps your existing `.env`, memory, and MCP config intact.
:::

## Launch JARVIS {#quick-configure}

During step 6 of the installer, you can reuse your Fast Brain key across Semantic Router, LTM Extraction, and Proactive Agent, and optionally add one `DEEPGRAM_API_KEY` for voice (STT + Flux TTS; falls back to Edge-TTS if skipped). You will also be asked whether to enable silent system-tray auto-start on Windows login.

Once finished, open a **new** terminal (so the updated PATH loads) and run:

```powershell title="terminal"
jarvis
You can also launch Jarvis directly from the Windows Start Menu. Once the TrueColor boot matrix finishes loading:

Say "Jarvis" to activate hands-free wake-word listening
Press Ctrl+Shift+Space for instant voice listen without saying the wake word
Press Ctrl+Shift+J anywhere in Windows to open the warm text input popup
Press Esc or move your mouse to immediately abort active GUI automation
Run jarvis --tray to launch silently in the system tray, or jarvis doctor to run a full local health check
:::success icon=check_circle
Ready to go. Check Environment for fine-tuning models and Voice Setup for Nova-3 STT, Flux TTS, and offline Azure wake word setup. If anything fails, run jarvis doctor and visit Troubleshooting.
:::

:::info icon=system_update
Keeping JARVIS current. Run jarvis update — or paste the update.ps1 one-liner — to check for and install releases. Your .env, memory store, indexer data, MCP config, and session cookies are backed up automatically before applying changes.
:::

:::info icon=info
Need manual control? See the Installation guide for custom paths, Node.js WhatsApp bridge setup, and offline or troubleshooting steps.
:::