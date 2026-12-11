---
title: "Quick Start"
description: "Get JARVIS running in under five minutes with a one-block install on Windows with Python 3.10+ and Node.js 18+."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Beginner"
---
# Quick Start {#quick-start}

Get JARVIS running in under five minutes with the 1-click auto-installer. It handles Git, Python 3.11, Node.js, the virtual environment, the WhatsApp bridge, and the global CLI — all automatically, including installing missing prerequisites via winget.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Windows 10 or 11</strong></li>
              <li><strong>PowerShell</strong> (any version, no admin required)</li>
              <li><strong>~2 GB free disk</strong></li>
              <li><strong>Internet connection</strong></li>
              <li><strong>One LLM API key</strong> (Groq, OpenRouter, or OpenAI)</li>
            </ul>
          </div>
        </div>

## 1-Click Install (Recommended) {#quick-install}

Run this single command from PowerShell. The installer auto-installs any missing prerequisites, clones the repo to `%USERPROFILE%\Jarvis-OS-Agent`, sets up the Python and Node environments, registers the global `jarvis` CLI, and interactively prompts for your API keys.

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

:::info icon=info
**First run takes 5–10 minutes.** The installer downloads ~40 Python packages plus a local embedding model (~130 MB). Subsequent runs are near-instant. Windows may show a UAC prompt for the Visual C++ Redistributable — accept it.
:::

## Launch JARVIS {#quick-configure}

The installer prompts for API keys at the end of setup. Once it finishes, open a **new** terminal (the current one won't have the updated PATH) and run:

```text title="terminal"
jarvis
```

You should see the ASCII banner and a status line confirming voice input is enabled. Say *"Jarvis"* or hit `Ctrl+Shift+J` to summon it.

:::success icon=check_circle
**Done.** The next sections cover each subsystem in detail. If you hit an error, jump to [Troubleshooting](/documentation/troubleshooting).
:::

:::info icon=system_update
**Keeping JARVIS current.** Run `jarvis update` — or paste the [update.ps1 one-liner](/documentation/update) — to fetch the latest release. Your `.env`, memory graph, and MCP config are automatically backed up before any change. Full guide: [Update & Rollback](/documentation/update).
:::

:::info icon=info
**Prefer manual setup?** See the [Installation](/documentation/installation) page for step-by-step instructions if you need a custom install path, are offline, or the 1-click installer failed.
:::
