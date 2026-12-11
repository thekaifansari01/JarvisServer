---
title: "MCP Integration"
description: "Model Context Protocol integration with 18,000+ community servers. Add MCP tools via jarvis mcp CLI or Data/mcp_servers.json with live hot-reload, auto-namespacing as mcp__server__tool, and native Windows npx resolution."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Intermediate"
---
# MCP Integration {#mcp}

The Model Context Protocol lets JARVIS plug into 18,000+ community-built tool servers — GitHub, Brave Search, SQLite, Postgres, Notion, Slack, Docker, Puppeteer, and more — via a single JSON file.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Node.js 18+</strong> (24+ recommended for newest servers)</li>
              <li><code>pip install mcp</code> completed</li>
              <li><strong>API keys</strong> only if the chosen MCP server requires them</li>
            </ul>
          </div>
        </div>

## How it works {#mcp-how}

When `Data/mcp_servers.json` exists with valid configs, JARVIS:

- Spawns each configured MCP server as a subprocess
- Performs a JSON-RPC handshake to discover tools
- Converts tool schemas into native function declarations
- Exposes them to the agent as `mcp__<server>__<tool>`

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

## One-liner CLI & live hot-reload {#mcp-cli}

Add, remove, test, or toggle MCP servers directly from your terminal. If JARVIS is running, changes are hot-reloaded in the background within 2 seconds with zero restarts:

```text title="terminal"
# Add an NPX or Python MCP server
jarvis mcp add everything npx @modelcontextprotocol/server-everything

# Add a server with environment variables
jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx

# List, test, disable, enable, or remove servers live
jarvis mcp list
jarvis mcp test everything
jarvis mcp disable everything
jarvis mcp enable everything
jarvis mcp remove everything
```

## JSON configuration example {#mcp-config}

You can also edit `Data/mcp_servers.json` directly (saved changes auto-sync live):

```text title="description"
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
    }
  }
}
```

Startup or live hot-reload logs confirm the active tools immediately:

```text title="terminal"
MCP: server 'github' connected (40 tools).
MCP: server 'sqlite' connected (6 tools).
MCP: ready with 46 tools from 2 servers.
```

## Native Windows resolution {#mcp-windows}

:::info icon=info
JARVIS automatically resolves `npx` shims on Windows directly to `node.exe` + `npx-cli.js` and injects `-y` automatically — no `cmd /c` wrapper needed.
:::

## Popular servers {#mcp-popular}

| Server | What it adds | API key? |
| --- | --- | --- |
| GitHub | Repos, issues, PRs, search | Personal access token |
| Brave Search | Web, news, local search | Free tier (2k/mo) |
| SQLite | Natural-language DB queries | None |
| Postgres | DB queries on live databases | Connection string |
| Notion | Pages, databases, comments | Integration token |
| Slack | Channels, messages, users | Bot token |
| Docker | Container lifecycle | None |
| Puppeteer | Headless browser automation | None |
| Fetch | URL fetch + readability | None |

:::info icon=info
**Skip redundant servers.** Filesystem MCP overlaps with native `file_operations`. Memory MCP overlaps with the built-in 5-tier memory. Puppeteer overlaps with `gui_controller`. Only add servers that introduce net-new capabilities.
:::

## Disabling MCP {#mcp-disable}

MCP is **opt-in by design**. Delete `Data/mcp_servers.json` or set it to `{ "mcpServers": {} }`. JARVIS boots identically to the pre-MCP version with zero overhead.
