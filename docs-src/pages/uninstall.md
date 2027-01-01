---
title: "Uninstall"
description: "Complete removal of JARVIS OS Agent v3.0 on Windows via jarvis uninstall or uninstall.ps1: stops processes, prompts for Desktop backup, cleans native jarvis.exe shims, Start Menu shortcut, auto-start Run key, registry, PATH, and %LOCALAPPDATA% backups."
updated: "2027-01-01"
published: "2026-11-13"
proficiency: "Beginner"
---
# Uninstall {#uninstall}

Remove JARVIS cleanly from Windows with a single command. The uninstaller stops active processes, offers a timestamped Desktop backup *before* deleting anything, cleans the native launcher, Start Menu shortcut, Windows auto-start entry, registry keys, and User PATH, removes `%LOCALAPPDATA%\Jarvis`, and verifies no residual artifacts remain.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>PowerShell</strong> (no admin required)</li>
      <li><strong>Close editors/terminals</strong> open inside the install directory so files aren't locked</li>
      <li><strong>Backup decision ready</strong> — you will be prompted before deletion</li>
    </ul>
  </div>
</div>

:::info icon=terminal
**Using the CLI?** Run `jarvis uninstall` — it copies `uninstall.ps1` to your temp directory and launches it in a separate console window so the install folder is not locked by its own process.
:::

## Run the uninstaller {#uninstall-run}

If the CLI is broken or missing, paste this one-liner in PowerShell:

```powershell title="terminal"
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri '[https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/uninstall.ps1](https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/uninstall.ps1)')))
```

:::warning icon=warning
**Backup prompt defaults to Yes.** When `.env`, `Data\jarvis_memory`, `Data\jarvis_indexer`, `Data\mcp_servers.json`, or `Data\SessionCookies` exist, `uninstall.ps1` asks to copy them to `Desktop\Jarvis_Backup_yyyyMMdd_HHmmss\`. Press **Enter** to back up, or **n** to delete permanently.
:::

## What gets removed {#uninstall-what-removes}

- **Running processes &amp; locks** — stops JARVIS `python.exe`, `pythonw.exe`, `node.exe`, `jarvis.exe`, and `pip.exe` processes plus `.jarvis.lock`, `jarvis.lock`, and `.jarvis_update.lock`
- **Legacy pip package** — runs `pip uninstall jarvis-cli -y` inside `.venv`
- **Launcher &amp; CLI shims** — removes `Data\bin\jarvis.exe`, `Data\bin\jarvis.exe.old`, `.venv\Scripts\jarvis.*`, and any resolved `jarvis` shims in common locations
- **Registry keys** — removes `HKCU:\Software\Classes\jarvis` (`jarvis://` URL protocol), `HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\jarvis.*`, and Windows auto-start **`HKCU:\Software\Microsoft\Windows\CurrentVersion\Run\Jarvis`**
- **Start Menu shortcut** — deletes `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Jarvis.lnk`
- **User PATH entries** — removes entries pointing to the install directory, `.venv\Scripts`, or `Data\bin` and broadcasts environment changes
- **Install directory &amp; updater backups** — removes `%USERPROFILE%\Jarvis-OS-Agent` (or detected custom path) and `%LOCALAPPDATA%\Jarvis`
- **Optional prompt (default No):** `Documents\Jarvis` (downloaded WhatsApp media, email attachments, generated images, Deep Research reports, and shared files)
- **Optional prompt (default No):** `~/.cache/huggingface/hub/models--BAAI--bge-small-en-v1.5` (~130 MB)

## What gets backed up first {#uninstall-what-preserves}

:::success icon=save
Before removing the install folder, accepting the backup prompt copies the following into `Desktop\Jarvis_Backup_yyyyMMdd_HHmmss\`:
:::

| Path | What it holds |
| --- | --- |
| `.env` | API keys and runtime configuration |
| `Data\jarvis_memory\` | `memories.jsonl`, chat history, daily summaries, retry queue, and RAG index |
| `Data\jarvis_indexer\` | Indexed folder paths, filters, and settings |
| `Data\mcp_servers.json` | MCP server configs and custom env vars |
| `Data\SessionCookies\` | Encrypted session files, WhatsApp/Telegram sessions, mobile bridge token, and `secret.key` |

:::danger icon=gpp_maybe
**Keep the Desktop backup folder private.** Because it contains `.env` and `Data\SessionCookies\secret.key`, do not upload or share it publicly. Delete it once you no longer need a restore copy.
:::

## What happens step by step {#uninstall-sequence}

1. **Stop active processes** — terminates running JARVIS processes and removes lock files.
2. **Backup prompt** — optionally copies `.env`, memory, indexer data, MCP config, and `SessionCookies` to Desktop (default Yes).
3. **Unregister pip CLI** — removes `jarvis-cli` from `.venv` if installed.
4. **Clean shims, registry, shortcut &amp; PATH** — deletes `Data\bin\jarvis.exe` and legacy shims, removes `jarvis://`, `App Paths`, `Run\Jarvis`, and `Jarvis.lnk`, and strips matching User PATH entries.
5. **Remove core directory &amp; `%LOCALAPPDATA%\Jarvis`** — clears read-only attributes and deletes the folder tree (scheduling hidden deferred cleanup after exit if files remain briefly locked).
6. **Check `Documents\Jarvis`** — optional prompt to delete external media/shared files (default No).
7. **Check HuggingFace cache** — optional prompt to delete `models--BAAI--bge-small-en-v1.5` (~130 MB, default No).
8. **Post-uninstall verification** — checks registry keys, `Run\Jarvis`, `Jarvis.lnk`, install directory, `where.exe jarvis`, and User PATH, reporting any residual items clearly.

## Troubleshooting {#uninstall-trouble}

<details class="faq">
  <summary>Install folder shows deferred cleanup queued{{icon:add}}</summary>
  <div class="faq-body">Expected if a shell or file handle still referenced the directory while uninstalling. Close the window and open a new terminal — the deferred cleanup command finishes removing the directory automatically a few seconds later.</div>
</details>

<details class="faq">
  <summary><code>jarvis</code> still resolves in an open terminal{{icon:add}}</summary>
  <div class="faq-body">Existing terminals keep the old PATH cached in memory. Open a <strong>new</strong> terminal window; if it still resolves, run <code>where.exe jarvis</code> to inspect any leftover shim path.</div>
</details>

<details class="faq">
  <summary>Windows Defender blocked the PowerShell one-liner{{icon:add}}</summary>
  <div class="faq-body">Download <code>uninstall.ps1</code> from the latest GitHub release, review it in Notepad, and run <code>powershell -ExecutionPolicy Bypass -File .\uninstall.ps1</code>.</div>
</details>

<details class="faq">
  <summary>I skipped the backup prompt by mistake{{icon:add}}</summary>
  <div class="faq-body">Once the install folder and <code>%LOCALAPPDATA%\Jarvis</code> are removed, local <code>.env</code> keys and memories cannot be recovered automatically. Accept the default-Yes backup prompt if you plan to reinstall later.</div>
</details>