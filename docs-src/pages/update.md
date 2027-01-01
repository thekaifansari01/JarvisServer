---
title: "Update & Rollback"
description: "How to update JARVIS OS Agent v3.0 using jarvis update or update.ps1: release channels (stable, edge, pinned), automatic %LOCALAPPDATA% backups, .env.example merging, dependency hash skipping, native launcher refresh, and one-command rollback."
updated: "2027-01-01"
published: "2026-11-13"
proficiency: "Beginner"
---
# Update &amp; Rollback {#update}

Keep JARVIS current with a single command. Every update creates a safety backup inside `%LOCALAPPDATA%\Jarvis\Backups\`, stops active processes cleanly, switches the Git install to the target tag or commit, merges any new keys from `.env.example`, syncs Python/Node dependencies only when changed, verifies core imports, refreshes the native `Data\bin\jarvis.exe` launcher if stale, and automatically rolls back if health verification fails.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Active Git installation</strong> (created by <code>install.ps1</code> or manual <code>git clone</code>)</li>
      <li><strong>Internet connection</strong> to fetch GitHub tags and updates</li>
      <li><strong>Free disk space</strong> for backups and updated packages</li>
    </ul>
  </div>
</div>

## Update via CLI (recommended) {#update-cli}

`jarvis update` calls `update.ps1` with your installation path and tracks state inside `.jarvis_state.json`. It automatically stops running JARVIS processes before applying changes.

| Command | What it does |
| --- | --- |
| `jarvis update` | Check for updates on the active channel and apply them |
| `jarvis update --check` | Show current version, channel, latest stable tag, and edge commit count without modifying files (alias: `--status`) |
| `jarvis update --channel stable` | Track tagged stable releases (shorthand: `--stable`) |
| `jarvis update --channel edge` | Track latest `origin/main` commits (shorthand: `--edge`) |
| `jarvis update --channel pinned` | Freeze on the current commit and skip auto-updates (shorthand: `--pinned`) |
| `jarvis update --rollback` | Restore the previous recorded commit/version and backup (alias: `--revert`) |
| `jarvis update --force` | Force re-sync codebase and Python/Node dependencies even if hashes match (`-f`) |
| `jarvis update --auto-update` | Skip interactive update confirmation prompts (`--auto`, `--yes`, `-y`) |
| `jarvis update --silent` | Minimal output for scripted checks or automation (`--quiet`, `-q`) |
| `jarvis update --cooldown <days>` | Override the edge-channel suggestion cooldown in days (default `7`) |

## Update via PowerShell one-liner {#update-powershell}

Use this if the `jarvis` CLI is broken, missing from PATH, or unregistered:

```powershell title="terminal"
Set-ExecutionPolicy Bypass -Scope Process -Force; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; & ([scriptblock]::Create((Invoke-RestMethod -Uri '[https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1](https://github.com/thekaifansari01/Jarvis-OS-Agent/releases/latest/download/update.ps1)')))
```

:::info icon=info
**Same updater engine.** The one-liner runs the exact same `update.ps1` logic as `jarvis update` — auto-detecting your install path from the Registry (`Software\Classes\jarvis`), CLI shims, or standard folders like `%USERPROFILE%\Jarvis-OS-Agent`.
:::

## Update channels {#update-channels}

| Channel | Target Ref | Best for |
| --- | --- | --- |
| **stable** | Latest non-prerelease `v*` Git tag | Everyday use — tagged releases |
| **edge** | `origin/main` HEAD | Early adopters testing bleeding-edge commits |
| **pinned** | Current local commit | Frozen deployments (manual `--force` only) |

When running `jarvis update` on `stable` and `origin/main` has newer commits ahead of the current tag, the updater shows an optional interactive prompt offering: `[1]` stay on stable, `[2]` try edge, `[3]` remind in 30 days, or `[4]` never ask again.

## What gets preserved &amp; backed up {#update-what-preserved}

Before modifying code, `update.ps1` saves a timestamped snapshot to **`%LOCALAPPDATA%\Jarvis\Backups\Update_yyyyMMdd_HHmmss\`** (automatically retaining the latest **5** backups and pruning older ones):

- **`.env`** — API keys and settings (new keys from `.env.example` are appended without overwriting existing values or writing `your_key_here` placeholders)
- **`Data\jarvis_memory\`** — `memories.jsonl`, chat history, daily summaries, retry queue, and RAG index
- **`Data\jarvis_indexer\`** — indexed folders, filters, and settings
- **`Data\mcp_servers.json`** — MCP server configurations
- **`Data\SessionCookies\`** — encrypted tokens, `secret.key`, WhatsApp/Telegram sessions, and mobile bridge token

Local uncommitted modifications outside runtime lock/state files are automatically stashed (`jarvis-pre-update-*`) and re-applied after the update completes. Models (`Data\model\`) and fonts (`Data\fonts\`) stay in place untouched.

## Rolling back {#update-rollback}

If an update introduces a regression, restore the previous working commit and user-data snapshot in one command:

```powershell title="terminal"
jarvis update --rollback
```

Rollback checks out the previous recorded commit/version from `.jarvis_state.json`, restores the backup snapshot, force-reinstalls Python dependencies matching that commit's `requirements.txt`, syncs Node packages, refreshes the native launcher if stale, and updates `.jarvis_state.json`.

:::warning icon=warning
**Single-step automatic rollback.** `.jarvis_state.json` records the single previous commit/version. For older snapshots, inspect the retained folders under `%LOCALAPPDATA%\Jarvis\Backups\Update_*\` (up to 5 kept).
:::

## What happens step by step {#update-sequence}

1. **Fetch remote metadata** — runs `git fetch --tags --prune --force origin` (automatically unshallowing shallow clones when needed).
2. **Determine target version** — selects latest stable `v*` tag, `origin/main` (edge), or stops if pinned / already current; shows recent changelog commits for stable upgrades.
3. **Create safety backup** — stashes dirty working tree changes if present and copies `.env`, `Data\mcp_servers.json`, `Data\jarvis_memory`, `Data\jarvis_indexer`, and `Data\SessionCookies` to `%LOCALAPPDATA%\Jarvis\Backups\Update_<timestamp>\`.
4. **Stop active processes** — terminates running JARVIS `python.exe`, `pythonw.exe`, `node.exe`, `jarvis.exe`, and `pip.exe` processes and clears lock files.
5. **Apply update &amp; merge `.env.example`** — resets Git to the target ref and appends any newly introduced keys from `.env.example` without clobbering existing settings.
6. **Smart dependency sync** — compares SHA-256 hashes of `requirements.txt` (`deps_hash`) and `BaileysServer/package*.json` (`npm_hash`), skipping `pip install` / `npm ci` when unchanged unless `--force` is passed.
7. **Health check &amp; launcher refresh** — verifies `.venv` Python responds and `import JarvisProtocol` succeeds (auto-rolling back on failure), re-runs `SetupRegistry.py --non-interactive` if `Data\bin\jarvis.exe` or `Jarvis.lnk` is missing/outdated, restores any stash, and writes `.jarvis_state.json`.

## Troubleshooting {#update-trouble}

<details class="faq">
  <summary>"Another update is already running" error{{icon:add}}</summary>
  <div class="faq-body"><code>update.ps1</code> guards concurrent runs with <code>.jarvis_update.lock</code>. Wait for the active PowerShell updater window to finish; stale locks from dead PIDs are cleared automatically on the next run.</div>
</details>

<details class="faq">
  <summary>Health check failed and updater rolled back automatically{{icon:add}}</summary>
  <div class="faq-body">Your previous version and data backup were restored safely. Inspect the Python dependency or <code>JarvisProtocol</code> error printed above rollback, or retry with <code>jarvis update --force</code> once resolved.</div>
</details>

<details class="faq">
  <summary>Local modifications caused a stash pop warning{{icon:add}}</summary>
  <div class="faq-body">If your local edits conflicted with the updated release, your edits remain preserved safely in Git stash (<code>git stash list</code>). Resolve conflicts manually or discard if no longer needed.</div>
</details>

<details class="faq">
  <summary>Where are old update backups stored?{{icon:add}}</summary>
  <div class="faq-body">Inside <code>%LOCALAPPDATA%\Jarvis\Backups\</code>. The updater automatically keeps only the 5 most recent <code>Update_*</code> directories so disk usage stays bounded.</div>
</details>

<details class="faq">
  <summary>PowerShell one-liner is blocked by antivirus{{icon:add}}</summary>
  <div class="faq-body">Download <code>update.ps1</code> directly from the latest GitHub release, inspect it in Notepad, and run <code>powershell -ExecutionPolicy Bypass -File .\update.ps1</code>.</div>
</details>