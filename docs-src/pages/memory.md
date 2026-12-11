---
title: "Memory & RAG"
description: "JARVIS five-tier memory architecture: episodic rolling history, weighted semantic property graph LTM, hybrid BM25 plus vector RAG with RRF fusion, ephemeral TTL state, and behavioral pattern engine."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Memory & RAG {#memory}

JARVIS has five tiers of memory — from verbatim message history to long-term semantic graphs and hybrid RAG over your documents.

## The five tiers {#memory-tiers}

| # | Tier | What it stores | Retention |
| --- | --- | --- | --- |
| 1 | **Episodic** | Raw messages + execution logs | 15 days (2 raw + 13 summarized) |
| 2 | **Semantic** | Weighted property graph (facts, people, contacts) | Lifetime, with decay |
| 3 | **RAG** | Indexed documents via hybrid BM25 + vector | Until deleted |
| 4 | **Ephemeral** | 10-min TTL artifacts (last screenshot, generated image) | Auto-purged |
| 5 | **Behavioral** | Patterns extracted from your habits & routines | Lifetime, with decay |

## Unified Portal — Knowledge Indexer {#memory-dashboard}

JARVIS ships a single **Unified Portal** at one URL that serves all web UIs — **Knowledge Indexer**, **Mobile Bridge**, and **Live Logs** (lazy SSE log streaming across all services) — as tabs. Open it after launching:

```text title="language"
http://127.0.0.1:8000
```

Switch to the **Knowledge Indexer** tab in the portal sidebar. On first boot, the indexer auto-adds your `Documents` folder. You can add more from the **Folders** sub-tab — paste any absolute path and click **Add & Index**.

:::info icon=info
**Internal ports still active.** Behind the portal, the Indexer API runs on `127.0.0.1:8080` and the Mobile Bridge binds to `0.0.0.0:8090` (LAN-accessible for phone pairing). The portal aggregates both — you only need to remember `8000`.
:::

## Adding a new folder {#memory-add-folder}

1. **Open the Unified Portal** at `http://127.0.0.1:8000`.
2. **Click the Knowledge Indexer tab** in the sidebar.
3. **Go to the Folders sub-tab.**
4. **Paste an absolute path**, e.g. `D:/Projects` or `C:\Users\You\Desktop\notes`.
5. **Click Add & Index.** Progress streams live.

:::warning icon=warning
**System paths are auto-blocked.** Paths like `C:\Windows`, `Program Files`, and dev garbage (`node_modules`, `.git`, `venv`) are skipped automatically. Sensitive paths like `.ssh` and `.aws` trigger warnings.
:::

## Filters & exclusions {#memory-filters}

Open the **Filters** tab to tune indexing:

- **Max file size** — default 5 MB. Larger files are skipped.
- **Max depth** — how deep to recurse.
- **Custom ignore patterns** — e.g. `*.log`, `backup_*`, `node_modules`.

## Rebuilding the index {#memory-rebuild}

If embeddings feel stale or you changed the model:

```text title="terminal"
# Purge the vector index
Remove-Item -Recurse -Force Data\jarvis_memory\rag_chroma_db
Remove-Item Data\jarvis_memory\rag_hashes.json

# Restart JARVIS to rebuild automatically
jarvis
```
