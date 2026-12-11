---
title: "Data Model Reference"
description: "Complete JARVIS data storage reference: jarvis_memory, lifetime graph schema, behavioral patterns JSONL, RAG chunk metadata, rolling history, backup and restore commands, and migration between machines."
updated: "2026-12-07"
published: "2026-11-01"
proficiency: "Advanced"
---
# Data Model Reference {#data-model}

Everything JARVIS stores lives under `Data/`. This page documents every file, its schema, and how to back up or migrate your data safely.

## Directory map {#data-model-directory}

```text title="folder"
Data/
├── jarvis_memory/
│   ├── lifetime_graph.json                # LTM (NetworkX MultiDiGraph)
│   ├── behavioral_patterns.jsonl          # Behavioral engine
│   ├── master_chat_history.jsonl          # Raw rolling history
│   ├── master_chat_history.json           # Legacy format (auto-migrated)
│   ├── daily_summaries.jsonl              # Compressed past days
│   ├── extraction_retry_queue.jsonl       # Failed-extraction retry queue
│   ├── rag_chroma_db/                     # Vector index
│   └── rag_hashes.json                    # Change detection hashes
├── jarvis_indexer/
│   ├── folders.json                       # Indexed folders
│   ├── filters.json                       # Exclusion rules
│   └── settings.json                      # Indexer config
├── SessionCookies/
│   ├── token.enc                          # Fernet AES-encrypted Gmail IMAP/SMTP creds
│   ├── gmail_history.json                 # IMAP UID & UIDVALIDITY sync state
│   ├── announced_reminders.json           # Persistent 24h Calendar reminder dedup state
│   ├── calendar_token.enc                 # Fernet AES-encrypted Calendar token
│   ├── telegram_bot_token.enc             # Fernet AES-encrypted Bot token
│   ├── jarvis_telegram_session.session    # Telethon proactive MTProto session
│   ├── auth_info_baileys/                 # WhatsApp Baileys session credentials
│   └── secret.key                         # Local Fernet encryption key
├── cache/
│   └── meta_cache.json                    # Link preview metadata
├── fonts/
│   ├── english.ttf
│   ├── devangri.ttf
│   └── code.ttf
├── model/
│   ├── azure/jarvis.table                 # Wake word model
│   └── vosk-model-small/                  # Fallback
├── typing_status.json                     # Typing popup IPC
├── tts_status.json                        # TTS IPC
├── tts_word_sync.json                     # Word-sync IPC
├── tts_command.json                       # TTS control IPC
└── mcp_servers.json                       # MCP config
```

:::info icon=folder
**Proactive attachments & RAM inbox.** Incoming email attachments and WhatsApp/Telegram media are saved under `Documents/Jarvis/MediaVault/` (`Email_Attachments`, `WhatsApp_Media`, `Telegram_Media`). The **Pending Proactive Inbox Buffer** (up to 10 items, 20-minute TTL) lives strictly in RAM inside `Memory.py` and is never written to disk.
:::

## Memory graph schema {#data-model-memory-graph}

`jarvis_memory/lifetime_graph.json` is a NetworkX `MultiDiGraph` serialized in node-link format. Note the field is `links`, not `edges`:

```text title="description"
{
  "directed": true,
  "multigraph": true,
  "graph": {},
  "nodes": [
    {
      "id": "User",
      "created_at": "2026-03-15T10:22:00Z"
    },
    {
      "id": "Mumbai",
      "created_at": "2026-03-15T10:22:00Z"
    }
  ],
  "links": [
    {
      "source": "User",
      "target": "Mumbai",
      "relation": "LIVES_IN",
      "weight": 3,
      "count": 3,
      "first_seen": "2026-03-15",
      "last_seen": "2026-10-20",
      "archived": false,
      "inverse_of": null,
      "metadata": {
        "confidence": 0.95,
        "context": "User introduced themselves",
        "source_message": "Mai Mumbai se hu"
      }
    }
  ]
}
```

**Auto-archive:** Edges not seen in over 365 days are marked `archived: true` and filtered from queries. Re-mention the fact to un-archive and boost `weight`.

**Singular relations** (`LIVES_IN`, `WORKS_AT`, `HAS_PHONE`, etc.) supersede themselves — a new value archives the old one for the same `source` node.

## Behavioral patterns {#data-model-behavioral}

`jarvis_memory/behavioral_patterns.jsonl` — one JSON object per line:

```text title="description"
{
  "type": "routine",
  "domain": "scheduling",
  "topic": "scheduling_timing",
  "raw_statement": "I go to the gym at 8 AM every morning",
  "meaning": "User typically goes to the gym at 8 AM daily",
  "trigger_contexts": "morning fitness schedule gym workout",
  "confidence": 0.87,
  "evidence_count": 4,
  "active": true,
  "first_mentioned": "2026-03-15T06:12:00",
  "last_mentioned": "2026-10-20T07:45:00"
}
```

- **domain** — one of `coding`, `scheduling`, `communication`, `ui_design`, `lifestyle`
- **topic** — snake_case slot (e.g., `ui_theme`, `code_comments`, `communication_style`)
- **active** — `false` means candidate awaiting a second confirmation; promoted automatically on repeat or explicit permanent keyword
- **evidence_count** — incremented on each reinforcement; confidence scales with it

Retrieved via cosine similarity against the current command + recent turns. Top-2 above threshold auto-injected into the prompt. Contradictions (dark↔light, morning↔night, short↔detailed, formal↔casual, modular↔monolithic) supersede the old pattern.

## RAG chunk metadata {#data-model-rag}

ChromaDB chunks carry metadata for incremental reindexing:

```text title="description"
{
  "file_path": "C:\\Users\\Kaif\\Documents\\notes.md",
  "chunk_index": 3,
  "total_chunks": 12,
  "content": "...chunk text...",
  "file_hash": "sha256:abc123...",
  "embedding_model": "BAAI/bge-small-en-v1.5",
  "chunk_type": "text",
  "file_modified": "2026-10-15T10:22:00Z"
}
```

`rag_hashes.json` stores `file_path` → `hash` mapping for incremental scans. If the model changes, hashes are compared against model-embedded markers and the index auto-purges.

## Rolling history {#data-model-history}

`master_chat_history.jsonl` (raw, recent days):

```text title="description"
{
  "timestamp": "2026-11-06T17:32:11Z",
  "role": "user",
  "content": "build a todo app",
  "system_log": {
    "apps_opened": ["code.exe"],
    "apps_closed": [],
    "files_touched": ["tasks.py", "test_tasks.py"],
    "system_events": ["pytest_passed"]
  }
}
```

`daily_summaries.jsonl` (compressed older days):

```text title="description"
{
  "date": "2026-10-25",
  "summary": "User built a SQLite CLI todo app and iterated on pytest failures...",
  "message_count": 14,
  "generated_at": "2026-10-26T02:00:00"
}
```

## Extraction retry queue {#data-model-retry}

`jarvis_memory/extraction_retry_queue.jsonl` — failed memory-extraction attempts awaiting retry:

```text title="description"
{
  "message": "Mera new project Nova launch ho gaya",
  "timestamp": "2026-11-07T17:32:11",
  "last_attempt": "2026-11-07T17:42:15",
  "attempts": 1,
  "reason": "api_error: timeout"
}
```

A background drainer retries every 5 minutes. Entries drop after 3 failed attempts.

## Backup & restore {#data-model-backup}

### What to back up

| Path | Priority | Notes |
| --- | --- | --- |
| `jarvis_memory/` | 🔥 Critical | Memory graph, chat history, RAG index, retry queue |
| `SessionCookies/` | 🔥 Critical | Encrypted Gmail IMAP/SMTP creds, Calendar/Bot tokens & `secret.key` |
| `model/` | ⚠️ Recommended | Wake word models — re-downloadable but slow |
| `mcp_servers.json` | ⚠️ Recommended | MCP configs with API keys |
| `jarvis_indexer/` | ✅ Nice-to-have | Can be rebuilt from scratch |
| `cache/` | ❌ Skip | Regenerated on demand |
| `typing_status.json` etc. | ❌ Skip | Ephemeral IPC files |

### Backup command

```text title="terminal"
Compress-Archive -Path Data\jarvis_memory, Data\SessionCookies, Data\mcp_servers.json -DestinationPath jarvis-backup-$(Get-Date -Format yyyyMMdd).zip
```

### Restore command

```text title="terminal"
Expand-Archive -Path jarvis-backup-20261107.zip -DestinationPath . -Force
```

:::warning icon=warning
**Keep `secret.key` private.** All `.enc` files inside `Data/SessionCookies/` are Fernet AES-encrypted using `Data/SessionCookies/secret.key`. When migrating to a new machine, prefer re-authenticating fresh via `jarvis login --all` instead of copying session keys.
:::

## Migrating between machines {#data-model-migrate}

1. **On old machine** — run the backup command above.
2. **On new machine** — install JARVIS, then `jarvis reset --hard` to clear any auto-generated data.
3. **Extract backup** — copy the zip and extract into `Data/`.
4. **Re-authenticate** — run `jarvis login --all` because tokens are machine-bound.
5. **Rebuild RAG index** — delete `Data/jarvis_memory/rag_chroma_db` and `rag_hashes.json`, then restart JARVIS. It rebuilds automatically.
6. **Verify** — check that memory recall works: *"What do you know about me?"*
