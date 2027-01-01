---
title: "Data Model Reference"
description: "Complete JARVIS OS Agent v3.0 storage layout: memories.jsonl atomic store, episodic history, Silero VAD and wake models, native launcher binary, isolated rotating logs, .jarvis_state.json, backups, and machine migration."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Advanced"
---
# Data Model Reference {#data-model}

Everything persistent lives inside `Data/` (plus `.jarvis_state.json` at the repo root and update backups under `%LOCALAPPDATA%\Jarvis\Backups\`). This page documents every file, schema, and safe backup or migration steps.

## Directory map {#data-model-directory}

```text title="folder"
Jarvis-OS-Agent/
├── .env                                   # API keys and runtime configuration
├── .jarvis_state.json                     # Update channel, version, commit, hashes, rollback state
├── .jarvis.lock                           # Active runtime PID lock file
└── Data/
    ├── bin/
    │   └── jarvis.exe                     # Compiled native icon-embedded Windows launcher
    ├── icons/
    │   ├── jarvis.ico                     # Console, launcher, and Start Menu icon
    │   └── jarvis.png                     # System tray icon
    ├── jarvis_memory/
    │   ├── memories.jsonl                 # Unified Mem0-style atomic fact & preference store
    │   ├── master_chat_history.jsonl      # Raw rolling chat history
    │   ├── master_chat_history.json       # Legacy format (auto-migrated if present)
    │   ├── daily_summaries.jsonl          # Compressed daily summaries
    │   ├── extraction_retry_queue.jsonl   # Failed-extraction background retry queue
    │   ├── rag_chroma_db/                 # Local ChromaDB vector index
    │   └── rag_hashes.json                # Incremental RAG change-detection hashes
    ├── jarvis_indexer/
    │   ├── folders.json                   # Indexed folders
    │   ├── filters.json                   # Exclusion rules
    │   └── settings.json                  # Indexer settings
    ├── logs/
    │   ├── jarvis.log                     # Core runtime log
    │   ├── mobile_bridge.log              # Mobile Bridge subprocess log
    │   ├── portal.log                     # Unified Portal subprocess log
    │   ├── baileys.log                    # WhatsApp Baileys Node bridge log
    │   ├── agent_panel.log                # AgentPanel / TypingPopup / overlays log
    │   ├── stt_popup.log                  # SttPopup subprocess log
    │   └── faulthandler.log               # Native Python/Qt crash trace log
    ├── SessionCookies/
    │   ├── token.enc                      # Encrypted Gmail IMAP/SMTP creds
    │   ├── gmail_history.json             # IMAP sync state
    │   ├── announced_reminders.json       # Calendar reminder dedup state
    │   ├── calendar_token.enc             # Encrypted Google Calendar token
    │   ├── telegram_bot_token.enc         # Encrypted Telegram remote bot token
    │   ├── jarvis_telegram_session.session# Telethon session
    │   ├── auth_info_baileys/             # WhatsApp Baileys session credentials
    │   ├── chats.db                       # Local Baileys SQLite chat DB
    │   ├── mobile_bridge_token.json       # Local X-Jarvis-Token secret
    │   ├── connected_devices.json         # Active paired phone IDs
    │   ├── connected_devices_meta.json    # Phone battery, storage & capability metadata
    │   ├── FetchedEmails/                 # Saved email fetch JSON dumps
    │   └── secret.key                     # Local Fernet encryption key
    ├── model/
    │   ├── azure/jarvis.table             # Offline Azure wake word model
    │   ├── vosk-model-small/              # Fallback wake word model
    │   └── vad/silero_vad.onnx            # Neural Silero VAD model (auto-downloaded)
    └── mcp_servers.json                   # Auto-created MCP server configuration
```

:::info icon=folder
**MediaVault & RAM-only buffers.** Downloaded email attachments, WhatsApp/Telegram media, generated images, and Deep Research reports live under `Documents\Jarvis\`. The **Pending Proactive Inbox Buffer**, **VisionFrameBuffer**, and live **Screen Canvas** scene state stay in memory and are not written to disk.
:::

## Unified memory schema (`memories.jsonl`) {#data-model-memory-store}

`Data/jarvis_memory/memories.jsonl` replaces the legacy `lifetime_graph.json` and `behavioral_patterns.jsonl` files. Each line is an atomic JSON record written safely via `.jsonl.tmp` swap:

```json title="memories.jsonl"
{
  "id": "mem_a1b2c3d4",
  "text": "User prefers concise code with no inline comments",
  "kind": "preference",
  "tier": "core",
  "status": "active",
  "entities": ["User"],
  "confidence": 0.92,
  "evidence_count": 3,
  "source_message": "Always give me clean code without inline comments",
  "updated_at": "2027-01-01T14:20:00"
}
```

- **`kind`** — `"fact"` or `"preference"`
- **`tier`** — `"core"` (always included in compact Fast/Agentic previews) or `"contextual"` (retrieved on demand via lexical or hybrid vector search)
- **`status`** — `"active"` or `"superseded"` (old conflicting records remain auditable after replacement while excluded from active recall)
- **`entities`** — normalized entity list defaulting to `["User"]`
- **`evidence_count` & `confidence`** — incremented and reinforced whenever Stage B reconciliation confirms the same memory again

## RAG chunk metadata {#data-model-rag}

ChromaDB chunks under `Data/jarvis_memory/rag_chroma_db/` use `BAAI/bge-small-en-v1.5` (384-dim CPU embeddings) paired with `rag_hashes.json` for incremental change detection. If the embedding model changes or the index feels stale, delete `rag_chroma_db/` and `rag_hashes.json` and restart JARVIS to rebuild automatically.

## Rolling history & summaries {#data-model-history}

`master_chat_history.jsonl` keeps recent verbatim turns (`MEMORY_RAW_RETENTION_DAYS=2`), including optional `metadata` (`apps_opened`, `apps_closed`, `files_touched`, `system_events`). Older days roll into `daily_summaries.jsonl` (`MEMORY_SUMMARY_RETENTION_DAYS=15`, minimum `MEMORY_SUMMARY_MIN_MESSAGES=5`):

```json title="daily_summaries.jsonl"
{
  "date": "2026-12-28",
  "summary": "User updated Voice TTS configuration and verified diagnostics.",
  "message_count": 14,
  "generated_at": "2026-12-29T02:00:00"
}
```

## Extraction retry queue {#data-model-retry}

Failed memory extraction calls are queued in `Data/jarvis_memory/extraction_retry_queue.jsonl` and retried automatically in the background:

```json title="extraction_retry_queue.jsonl"
{
  "message": "My new repo is hosted on Vercel",
  "timestamp": "2027-01-01T12:10:00",
  "last_attempt": "2027-01-01T12:15:05",
  "attempts": 1,
  "reason": "api_error: timeout"
}
```

## Update state file (`.jarvis_state.json`) {#data-model-state}

Stored at the repository root and managed by `install.ps1` and `update.ps1`:

- Tracks `channel` (`stable`, `edge`, `pinned`), `version`, `commit`, `previous_version`, `previous_commit`, `previous_channel`, `last_backup_path`, `deps_hash`, `npm_hash`, edge prompt snooze/mute flags, and timestamps.
- Automated backups during `jarvis update` are saved in `%LOCALAPPDATA%\Jarvis\Backups\Update_<timestamp>\` (auto-retaining the latest 5 backups).

## Backup & restore {#data-model-backup}

### What to back up

| Path | Priority | Notes |
| --- | --- | --- |
| `Data/jarvis_memory/` | Critical | `memories.jsonl`, chat history, summaries, RAG index, retry queue |
| `Data/SessionCookies/` | Critical | Encrypted tokens, `secret.key`, WhatsApp/Telegram sessions, mobile bridge token |
| `.env` | Critical | API keys and tuning settings |
| `Data/mcp_servers.json` | Recommended | MCP server definitions and env vars |
| `Data/model/` | Recommended | Wake word and Silero VAD models (re-downloadable) |
| `Data/jarvis_indexer/` | Optional | Folder list and filters |
| `Data/logs/`, `Data/bin/` | Skip | Recreated automatically (`SetupRegistry.py` rebuilds `jarvis.exe`) |

### Backup command

```powershell title="terminal"
Compress-Archive -Path .env, Data\jarvis_memory, Data\SessionCookies, Data\mcp_servers.json -DestinationPath jarvis-backup-$(Get-Date -Format yyyyMMdd).zip
```

### Restore command

```powershell title="terminal"
Expand-Archive -Path jarvis-backup-20270101.zip -DestinationPath . -Force
```

:::warning icon=warning
**Keep `secret.key` private.** All `.enc` credential files in `Data/SessionCookies/` are Fernet AES-encrypted using `secret.key`. On a new machine, prefer re-authenticating fresh via `jarvis login --all`.
:::

## Migrating between machines {#data-model-migrate}

1. **On the old machine**, create the zip backup above.
2. **On the new machine**, install JARVIS, stop it, and run `jarvis reset --hard` if needed.
3. **Extract the backup** into the repository root so `.env` and `Data/` line up cleanly.
4. **Re-authenticate** with `jarvis login --all` for fresh machine sessions.
5. **Rebuild RAG** by deleting `Data\jarvis_memory\rag_chroma_db` and `Data\jarvis_memory\rag_hashes.json`, then run `jarvis`.
6. **Verify** by running `jarvis doctor` and asking *"What do you know about me?"*.