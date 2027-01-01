---
title: "Memory & RAG"
description: "JARVIS v3.0 memory architecture: unified Mem0-style atomic MemoryStore (memories.jsonl), two-stage extraction and reconciliation, two-tier Fast/Agentic injection, episodic history summaries, ephemeral state, and local CPU hybrid RAG."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Memory & RAG {#memory}

In v3.0, JARVIS replaces the separate NetworkX property graph and behavioral JSONL engines with a single **Mem0-style unified atomic store** (`core/brain/Memory/MemoryStore.py`), backed by rolling episodic history, ephemeral runtime state, and local CPU hybrid RAG over your files.

## Memory layers {#memory-tiers}

| # | Layer | Storage | What it stores | Retention |
| --- | --- | --- | --- | --- |
| 1 | **Unified Atomic Store** | `Data/jarvis_memory/memories.jsonl` | Durable personal `fact` and `preference` records (`core` / `contextual` tiers, `active` / `superseded` status) | Persistent until replaced or cleared |
| 2 | **Episodic History** | `master_chat_history.jsonl` + `daily_summaries.jsonl` | Verbatim recent conversations with execution logs plus compressed daily summaries | `MEMORY_RAW_RETENTION_DAYS=2` raw, `MEMORY_SUMMARY_RETENTION_DAYS=15` summarized |
| 3 | **Hybrid RAG Vault** | `rag_chroma_db/` + `rag_hashes.json` | Indexed local documents via BM25 + ChromaDB vectors with RRF fusion | Persistent until deleted or rebuilt |
| 4 | **Ephemeral & Proactive Inbox** | RAM only | Last artifact paths (600s TTL), VisionFrameBuffer, active canvas snapshot, pending confirmations (90s), Pending Proactive Inbox Buffer (20m) | Auto-purged |

## Two-stage Mem0 reconciliation {#memory-reconcile}

Memory writes run asynchronously through `ContextMemory` (`core/brain/Memory/Memory.py`) without blocking replies:

1. **Intent-separated gating:** `_decide_extraction_mode` combines the router's `intent_type` (`action`, `query`, `statement`, `mixed`) with question and trivial-message filters so casual questions and commands do not create noisy records.
2. **Stage A — Extraction (`_extract_stage_a`):** Calls `LTM_EXTRACTION_*` with the latest message plus up to 4 recent turns to extract atomic records carrying `text`, `kind` (`fact` or `preference`), `tier` (`core` or `contextual`), `entities`, and `confidence`.
3. **Candidate lookup (`find_reconcile_candidates`):** Matches each new candidate against existing active records using local `BAAI/bge-small-en-v1.5` cosine similarity (384-dim CPU embeddings), shared entity names, and email/phone detection (top 3 matches).
4. **Stage B — Reconciliation (`_reconcile_stage_b`):** Decides whether to **add** a new record, **reinforce** an existing record (incrementing `evidence_count` and boosting confidence), **replace** a conflicting record (marking the old entry `status: "superseded"`), or skip (`NOOP`).
5. **Atomic save & retry queue:** `MemoryStore.save()` swaps updates safely via `.jsonl.tmp`. Failed API extractions land in `extraction_retry_queue.jsonl` and retry automatically in the background; deferred warnings surface cleanly if an explicit save fails.

## Two-tier Fast vs. Agentic recall {#memory-recall}

- **FastBrain (`get_fast_context_details`):** Injects up to **6 core facts** and **6 core preferences** plus a non-blocking lexical/entity scan for up to **3 contextual facts** and **2 contextual preferences**.
- **AgenticBrain (`get_agentic_context_details`):** Injects up to **6 core facts** and **8 core preferences** plus hybrid retrieval (cosine similarity + lexical overlap + entity/fuzzy entity boost) for up to **4 contextual facts** and **3 contextual preferences**.
- **On-demand search (`memory_actions`):** Broad profile questions (*"mere baare mein kya yaad hai?"*) call `search_memory` with `query: "all"` and `kind: "all"` in one step; targeted lookups filter by `fact`, `preference`, or `all` with exact entity preservation.

## Unified Portal — Knowledge Indexer {#memory-dashboard}

JARVIS serves **Knowledge Indexer**, **Mobile Bridge**, and **Live Logs** (lazy SSE log streaming) from one local **Unified Portal**:

```text title="browser"
[http://127.0.0.1:8000](http://127.0.0.1:8000)
```

Switch to the **Knowledge Indexer** tab. On first boot, the indexer adds your `Documents` folder automatically. Behind the portal, the Indexer API runs on `127.0.0.1:8080` and Mobile Bridge binds to `0.0.0.0:8090` (LAN-accessible for phone pairing).

## Adding a new folder {#memory-add-folder}

1. **Open the Unified Portal** at `http://127.0.0.1:8000`.
2. **Select the Knowledge Indexer tab** in the sidebar.
3. **Open the Folders sub-tab.**
4. **Paste an absolute path**, e.g. `D:\Projects` or `C:\Users\You\Desktop\notes`.
5. **Click Add & Index.** Indexing progress streams live.

:::warning icon=warning
**System and build paths are auto-skipped.** Folders like `C:\Windows`, `Program Files`, `node_modules`, `.git`, and `.venv` are excluded automatically. Sensitive paths such as `.ssh` and `.aws` trigger warnings.
:::

## Filters & exclusions {#memory-filters}

Open the **Filters** tab to tune indexing behavior, or adjust RAG chunking in `.env` (`RAG_CHUNK_SIZE=1500`, `RAG_CHUNK_OVERLAP=200`, `RAG_TOP_K=15`, `RAG_RECENCY_BOOST=0.2`):

- **Max file size** — defaults to 5 MB; larger files are skipped
- **Max depth** — limits directory recursion depth
- **Custom ignore patterns** — e.g. `*.log`, `backup_*`, `node_modules`

## Rebuilding the index {#memory-rebuild}

If RAG embeddings become stale or you switch embedding models, stop JARVIS, remove the vector index files, and relaunch:

```powershell title="terminal"
Remove-Item -Recurse -Force Data\jarvis_memory\rag_chroma_db
Remove-Item Data\jarvis_memory\rag_hashes.json
jarvis
```

:::info icon=info
**Inspect or clear memory safely.** Run `jarvis memory --clear` while JARVIS is stopped to wipe stored memories and chat history while keeping your logged-in sessions intact. See [Data Model](/documentation/data-model) for the `memories.jsonl` schema.
:::