---
title: "Update & Rollback"
description: "How to update JARVIS OS Agent using the jarvis update CLI, the PowerShell update.ps1 one-liner, and channel switching. Includes rollback and what state is preserved during upgrades."
updated: "2026-11-13"
published: "2026-11-13"
proficiency: "Beginner"
---
# Update & Rollback {#update}

Keep JARVIS current with a single command. Every update automatically backs up your `.env`, lifelong memory graph, indexer settings, and MCP config to the Desktop — then updates the code and dependencies in place. Rollback is one command away if anything breaks.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Stop JARVIS</strong> (Ctrl+C in the running terminal)</li>
              <li><strong>~2 GB free disk</strong> for the new release + backup</li>
              <li><strong>Internet connection</strong> to reach GitHub</li>
            </ul>
          </div>
        </div>

## Update via CLI (recommended) {#update-cli}

The `jarvis update` command is the safest path. It checks for a newer release, runs the backup, and updates in place. All subcommands are safe to re-run.

| Command | What it does |
| --- | --- |
| `jarvis update` | Check for updates and upgrade to the latest release |
| `jarvis update --check` | Print current version + latest version without changing anything |
| `jarvis update --channel stable` | Track the stable release channel (default) |
| `jarvis update --channel edge` | Track edge builds — features land earlier, minor bugs possible |
| `jarvis update --channel pinned` | Pin to a specific version, no automatic upgrades |
| `jarvis update --rollback` | Restore the previous working version and its backup |

## Update via PowerShell one-liner {#update-powershell}

Use this if the `jarvis` CLI is not on PATH, or you want to update without entering the virtual environment. The script is downloaded from the latest GitHub release and executed in-process:

```text title="terminal"
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri 'https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1')))
```

:::info icon=info
**Same behavior as the CLI.** The one-liner runs the exact same update logic as `jarvis update` — backup prompt, dependency refresh, and rollback safety net included. No admin rights required.
:::

## Update channels {#update-channels}

Channels let you trade stability for bleeding-edge features. Switch any time — your data is preserved.

| Channel | Best for | Frequency |
| --- | --- | --- |
| **stable** | Everyday use — tested, tagged releases | Weekly to monthly |
| **edge** | Early adopters — latest features, minor regressions possible | Daily to weekly |
| **pinned** | Air-gapped installs, frozen deployments | Manual only |

## What gets preserved {#update-what-preserved}

The updater never touches your personal data. Before any file is changed, everything below is copied to `Desktop\Jarvis_Backup_yyyyMMdd_HHmmss\`:

- **`.env`** — all your API keys and provider config
- **`Data\jarvis_memory\`** — lifelong memory graph, behavioral patterns, RAG index, chat history, retry queue
- **`Data\jarvis_indexer\`** — indexer folders, filters, settings
- **`Data\mcp_servers.json`** — MCP configs, including tokens
- **`Data\model\`** — wake word models (Azure + Vosk)
- **`Data\fonts\`** — custom fonts for the UI

Only the `.venv`, `node_modules`, and source code are replaced. Dependencies are reinstalled fresh on the new release.

## Rolling back {#update-rollback}

If the new version introduces a regression, rollback is a single command:

```text title="terminal"
jarvis update --rollback
```

This restores the last known-good version from the most recent backup, then reinstalls dependencies against the previous `requirements.txt`. State files are restored from the backup taken during the original update.

:::warning icon=warning
**Only one step back.** Rollback restores the single previous version, not a full history. For older states, unpack a manual backup from `Desktop\Jarvis_Backup_*`.
:::

## What happens step by step {#update-sequence}

1. **Version check** — queries the latest GitHub release and compares against local version.
2. **Backup** — copies `.env`, memory, indexer, MCP config, models, and fonts to a timestamped Desktop folder.
3. **Fetch** — downloads the new release archive and verifies its checksum.
4. **Replace code** — swaps source files, preserves user data directories.
5. **Refresh Python env** — reinstalls `requirements.txt` against the existing venv (CPU-optimized PyTorch re-applied).
6. **Refresh Node bridge** — runs `npm install` inside `tools/Messanger/whatsapp/BaileysServer`.
7. **Sanity check** — imports the new code and validates all required modules load.
8. **Success banner** — prints the new version and reminder to restart.

## Troubleshooting {#update-trouble}

<details class="faq">
          <summary>Update fails with "JARVIS is still running"{{icon:add}}</summary>
          <div class="faq-body">Stop JARVIS with <code>Ctrl+C</code> first. The updater refuses to touch files while the process tree is alive. If Ctrl+C hangs, close the terminal window — the lock file will be cleared on the next successful update.</div>
        </details>

<details class="faq">
          <summary>Rollback restores code but dependencies still broken{{icon:add}}</summary>
          <div class="faq-body">Manually activate the venv and run <code>pip install -r requirements.txt</code>. In rare cases, a transitive dependency cache becomes stale — delete <code>.venv</code> and re-run the installer.</div>
        </details>

<details class="faq">
          <summary>Backup folder is huge on Desktop{{icon:add}}</summary>
          <div class="faq-body">Backups include the full memory graph and models. After a successful update, old <code>Jarvis_Backup_*</code> folders can be safely deleted — keep only the most recent one for rollback safety.</div>
        </details>

<details class="faq">
          <summary>Update downloaded but JARVIS won't start{{icon:add}}</summary>
          <div class="faq-body">Check the startup error. Most failures are missing Python packages. Run <code>.\.venv\Scripts\Activate.ps1</code> then <code>pip install -r requirements.txt</code>. If persistent, run <code>jarvis update --rollback</code> to restore the previous version.</div>
        </details>

<details class="faq">
          <summary>PowerShell one-liner is blocked by antivirus{{icon:add}}</summary>
          <div class="faq-body">Add PowerShell to the exclusion list temporarily, or download <code>update.ps1</code> manually from the latest GitHub release and run <code>&amp; .\update.ps1</code>. Same script, just bypasses the Invoke-RestMethod pattern that AV flags.</div>
        </details>
