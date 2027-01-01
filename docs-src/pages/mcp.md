---
title: "MCP Integration"
description: "JARVIS OS Agent v3.0 Model Context Protocol integration: auto-created Data/mcp_servers.json, live 2-second hot-reload, stdio/HTTP/SSE transports, activity-aware startup timeouts up to 300s, Windows npx resolution, watchdog recovery, and sleep/wake reconnect."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# MCP Integration {#mcp}

The Model Context Protocol (MCP) lets JARVIS connect external tool servers — GitHub, Brave Search, SQLite, Postgres, Notion, Slack, Docker, Fetch, Playwright, or your own custom servers — through `jarvis mcp` commands or `Data/mcp_servers.json`, with live hot-reload and zero restarts.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Node.js 18+</strong> for <code>npx</code> servers (auto-installed by <code>install.ps1</code> in user scope without admin rights)</li>
      <li><strong><code>mcp</code> Python package</strong> (already included in <code>requirements.txt</code>)</li>
      <li><strong>API keys</strong> only if the specific MCP server requires them</li>
    </ul>
  </div>
</div>

## How it works {#mcp-how}

On startup, `MCPManager` (`core/mcp/MCPManager.py`) automatically ensures `Data/mcp_servers.json` exists. When active servers are configured, JARVIS:

- Connects enabled servers in parallel (`ThreadPoolExecutor`, up to 6 concurrent workers) over `stdio`, streamable HTTP, or SSE
- Performs the JSON-RPC handshake and converts discovered schemas (including zero-argument tools) into native AgenticBrain declarations
- Namespaces every external tool cleanly as `mcp__<server>__<tool>`
- Injects a compact `<connected_mcp_servers>` summary into AgenticBrain and router hints so mentioning `mcp` or a connected server/tool name routes directly to `AGENTIC`
- Keeps external headless MCP workflows clearly separated from visible desktop `gui_controller` tasks
- Watches `Data/mcp_servers.json` every 2 seconds (checking `mtime_ns` and file size) to hot-reload additions, updates, disables, removals, and retries automatically

<div class="interactive-widget mcp-builder" data-widget="mcp-builder">
  <div class="widget-head">
    <div>
      <div class="widget-eyebrow">{{icon:extension}}Interactive Configurator</div>
      <h3>Build <code>Data/mcp_servers.json</code></h3>
    </div>
    <div class="widget-actions">
      <div class="widget-mode-switch" role="tablist" aria-label="Output format">
        <button type="button" class="widget-mode-btn active" data-mcp-mode="json">JSON</button>
        <button type="button" class="widget-mode-btn" data-mcp-mode="cli">CLI One-Liners</button>
      </div>
      <button type="button" class="widget-btn primary" data-mcp-copy>{{icon:content_copy}}<span>Copy</span></button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">Toggle Community Servers</span>
    <div class="widget-chips">
      <button type="button" class="widget-chip active" data-mcp-srv="github">GitHub</button>
      <button type="button" class="widget-chip active" data-mcp-srv="sqlite">SQLite</button>
      <button type="button" class="widget-chip" data-mcp-srv="brave">Brave Search</button>
      <button type="button" class="widget-chip" data-mcp-srv="postgres">Postgres</button>
      <button type="button" class="widget-chip" data-mcp-srv="notion">Notion</button>
      <button type="button" class="widget-chip" data-mcp-srv="docker">Docker</button>
      <button type="button" class="widget-chip" data-mcp-srv="fetch">Fetch</button>
      <button type="button" class="widget-chip" data-mcp-srv="everything">Everything (Test)</button>
    </div>
  </div>
  <div class="widget-output">
    <div class="widget-output-bar"><span data-mcp-filename>Data/mcp_servers.json</span><span class="widget-meta" data-mcp-meta>2 servers selected</span></div>
    <pre><code data-mcp-code></code></pre>
  </div>
</div>

## One-liner CLI &amp; live hot-reload {#mcp-cli}

All `jarvis mcp` commands are safe to run while JARVIS is active. Updates write atomically to `Data/mcp_servers.json` and hot-reload in the background within roughly 2 seconds:

```powershell title="terminal"
jarvis mcp add everything npx @modelcontextprotocol/server-everything
jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx
jarvis mcp add remote_docs [https://example.com/mcp/sse](https://example.com/mcp/sse) -H Authorization="Bearer xxx"
jarvis mcp list
jarvis mcp test everything
jarvis mcp test everything --timeout 180
jarvis mcp disable everything
jarvis mcp enable everything
jarvis mcp remove everything
```

### Supported `jarvis mcp add` flags {#mcp-flags}

| Flag | Applies To | Purpose |
| --- | --- | --- |
| `-e K=V` / `--env K=V` | `stdio` | Passes environment variables to the server subprocess |
| `-H K=V` / `--header K=V` | `URL` (`http://` / `https://`) | Adds HTTP request headers (also accepts `K:V`) |
| `--cwd <dir>` | `stdio` | Sets the working directory for the server command |
| `--timeout <sec>` | Both | Overrides startup handshake timeout (minimum `5s`) |
| `--call-timeout <sec>` | Both | Overrides per-tool execution timeout (minimum `5s`) |
| `--max-timeout <sec>` | Both | Overrides maximum activity-aware timeout ceiling (minimum `5s`) |
| `--` | Both | Stops flag parsing so subsequent tokens pass straight to the server command |

## JSON configuration example {#mcp-config}

You can also edit `Data/mcp_servers.json` directly:

```json title="Data/mcp_servers.json"
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_xxxxxxxxxxxx"
      },
      "call_timeout": 60
    },
    "sqlite": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "C:/data/mydb.sqlite"]
    },
    "remote_docs": {
      "url": "[https://example.com/mcp/sse](https://example.com/mcp/sse)",
      "headers": {
        "Authorization": "Bearer xxxxxxxxxxxx"
      }
    }
  }
}
```

Confirm live connection and discovered tools with `jarvis mcp test <name>` or inside `Data/logs/jarvis.log`:

```text title="terminal"
MCP: server 'github' connected (40 tools).
MCP: server 'sqlite' connected (6 tools).
MCP: ready with 46 tools from 2 servers.
```

## Activity-aware timeouts, recovery &amp; diagnostics {#mcp-timeouts}

- **First-launch package downloads:** For `npx`, `uvx`, `npm`, `pnpm`, `bunx`, `yarn`, and `uv` servers, JARVIS uses an activity-aware startup timeout (up to `300s`) so initial binary/package downloads do not falsely abort. `jarvis mcp test <name>` streams live progress timestamps as the server initializes.
- **Playwright tip:** When adding a Playwright MCP server, pass `--browser msedge` or `--browser chrome` to reuse an installed browser instead of downloading Chromium.
- **Watchdog &amp; sleep/wake recovery:** `ServiceWatchdog` tracks `is_alive()` and `is_ready()`, and `BackgroundServices.recover_after_sleep()` triggers `mcp_manager.recover()` after Windows resumes from sleep to reconnect any dropped servers.
- **Error detection:** Both `ToolBridge` and `AgenticBrain` inspect structured and text-formatted MCP errors so silent server failures surface cleanly as `[ERROR] [MCP:<server>]` observations.
- **Quick check:** Run `jarvis doctor` to validate `Data/mcp_servers.json` JSON syntax and active/enabled counts.

## Native Windows resolution {#mcp-windows}

:::info icon=info
JARVIS resolves Windows `npx` shims directly for smooth subprocess handling without extra manual wrappers. If a server fails to launch, run `jarvis mcp test <name>` to see the exact live stderr progress and error line.
:::

## Popular servers {#mcp-popular}

| Server | What it adds | API key? |
| --- | --- | --- |
| GitHub | Repos, issues, PRs, code search | Personal access token |
| Brave Search | Web, news, and local search | Server API key |
| SQLite | Natural-language SQLite queries | None |
| Postgres | Queries against live Postgres databases | Connection string |
| Notion | Pages, databases, and comments | Integration token |
| Slack | Channels, messages, and users | Bot token |
| Docker | Container lifecycle operations | None |
| Playwright | Headless browser workflows | None |
| Fetch | URL fetching and content extraction | None |

:::info icon=info
**Avoid overlapping servers.** Built-in native tools already cover local file access (`file_operations`), personal memory (`memory_actions` + hybrid RAG), and visible desktop automation (`gui_controller`). Add MCP servers for external platforms or headless workflows that add net-new capabilities.
:::

## Disabling MCP {#mcp-disable}

MCP is opt-in and runs in standby with minimal overhead when no active servers are configured. Because `MCPManager` recreates a missing `Data/mcp_servers.json` automatically during hot-reload watching, disable servers using either:

- `jarvis mcp disable <name>` (adds `"disabled": true` without deleting config)
- `jarvis mcp remove <name>` or setting `Data/mcp_servers.json` to `{ "mcpServers": {} }`