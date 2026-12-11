---
title: "Uninstall"
description: "Complete removal of JARVIS OS Agent on Windows using jarvis uninstall or uninstall.ps1 with automatic Desktop backup for .env, memory graph, and MCP configuration."
updated: "2026-11-13"
published: "2026-11-13"
proficiency: "Beginner"
---
# Uninstall {#uninstall}

Complete removal of JARVIS with a single PowerShell command. The uninstaller stops all background services, cleans the Windows registry and PATH, removes the global CLI, and deletes the install folder. It also prompts to back up your `.env` API keys, Lifelong Memory Graph, and MCP config to the Desktop *before* deleting anything.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>PowerShell</strong> (elevated not required, but recommended)</li>
              <li><strong>Close all terminals</strong> running JARVIS</li>
              <li><strong>Backup decision ready</strong> — uninstaller will ask</li>
            </ul>
          </div>
        </div>

:::info icon=terminal
**Prefer the CLI?** Run `jarvis uninstall` — same behavior as the PowerShell one-liner below, including the backup prompt. Use this if the `jarvis` command is still working.
:::

## Run the uninstaller {#uninstall-run}

Open PowerShell and paste this single command. The script downloads fresh from the main branch and runs in-process:

```text title="terminal"
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/uninstall.ps1')))
```

:::warning icon=warning
**Backup prompt is default Yes.** When the uninstaller finds `.env`, `Data/jarvis_memory/`, or `Data/mcp_servers.json`, it will ask to back them up to `Desktop\Jarvis_Backup_yyyyMMdd_HHmmss\`. Press **Enter** to accept the backup, or **n** to skip (data will be permanently deleted).
:::

## What gets removed {#uninstall-what-removes}

- **Running processes** — kills all JARVIS-related Python/Node processes, plus the `jarvis.lock` file
- **User PATH entries** — removes `~/.local/bin`, WindowsApps shims, and any entry containing `jarvis-os-agent`
- **CLI shims** — `jarvis.cmd`, `jarvis.bat`, `jarvis.ps1` from common install paths
- **Registry keys** — `App Paths\jarvis.*` and `HKCU:\Software\Classes\jarvis`
- **Install folder** — `%USERPROFILE%\Jarvis-OS-Agent` including `.venv`, `node_modules`, and codebase
- **HuggingFace cache** — `~/.cache/huggingface/hub/models--BAAI--bge-small-en-v1.5` (~130 MB, optional prompt)
- **Documents media** — `Documents\Jarvis` (WhatsApp downloads, shared files) — optional prompt

## What gets backed up first {#uninstall-what-preserves}

:::success icon=save
Before deleting the install folder, the uninstaller prompts to copy these to `Desktop\Jarvis_Backup_yyyyMMdd_HHmmss\`:
:::

| File | What it holds |
| --- | --- |
| `.env` | All your API keys and provider config |
| `Data\jarvis_memory\` | Lifelong memory graph, behavioral patterns, RAG index, chat history |
| `Data\jarvis_indexer\` | Indexer folder list, filters, and settings |
| `Data\mcp_servers.json` | MCP server configs (including any tokens/keys) |

:::info icon=info
**Session credentials are not backed up.** Encrypted session files in `Data/SessionCookies/` (Gmail IMAP/SMTP App Password, Calendar token, Telegram/WhatsApp sessions) are intentionally excluded from backups for security. Re-authenticate via `jarvis login --all` after a fresh install.
:::

## What happens step by step {#uninstall-sequence}

1. **Stopping processes** — scans `Win32_Process` for anything with executable path or command line inside `%USERPROFILE%\Jarvis-OS-Agent` and kills them (2s wait for handles to release).
2. **Backup prompt** — if `.env`, memory, or MCP config exists, asks to back up to Desktop (default Yes).
3. **Registry + PATH cleanup** — removes User PATH entries matching JARVIS folders or `jarvis-os-agent`, deletes CLI shims, and cleans `App Paths` + `Classes\jarvis` registry keys.
4. **Core folder deletion** — uses `Remove-Item -Recurse -Force` with read-only bit clearing. Falls back to `cmd /c rmdir /s /q` for stubborn locked files.
5. **External media prompt** — asks whether to also delete `Documents\Jarvis` (default No).
6. **Embedding cache prompt** — asks to remove `~/.cache/huggingface/hub/models--BAAI--bge-small-en-v1.5` (~130 MB, default No).
7. **Success banner** — "J.A.R.V.I.S. OS Agent Uninstalled Successfully!"

## Troubleshooting {#uninstall-trouble}

<details class="faq">
          <summary>Some files in <code>Jarvis-OS-Agent</code> couldn't be deleted{{icon:add}}</summary>
          <div class="faq-body">A process is still holding the files (usually <code>python.exe</code> or <code>node.exe</code>). Close all terminals and editors (VS Code, Notepad++) that have files open inside that folder. Then manually delete <code>%USERPROFILE%\Jarvis-OS-Agent</code> via File Explorer — the uninstaller already cleaned everything else.</div>
        </details>

<details class="faq">
          <summary><code>jarvis</code> command still works after uninstall{{icon:add}}</summary>
          <div class="faq-body">Open a <strong>new</strong> terminal — the old one still has the stale PATH in memory. If it still runs, check <code>Get-Command jarvis</code> to find the shim location and delete it manually.</div>
        </details>

<details class="faq">
          <summary>Windows Defender blocked the script{{icon:add}}</summary>
          <div class="faq-body">Antivirus flags <code>Invoke-RestMethod</code> + <code>scriptblock</code> patterns sometimes. Add PowerShell to the exclusion list temporarily, or download the raw script manually and run it with <code>&amp; .\uninstall.ps1</code>.</div>
        </details>

<details class="faq">
          <summary>I skipped the backup by mistake{{icon:add}}</summary>
          <div class="faq-body">If the install folder is already gone, your <code>.env</code> and memory graph are unrecoverable — they were stored <em>inside</em> that folder. Next time, accept the backup prompt (default Yes) before proceeding.</div>
        </details>
