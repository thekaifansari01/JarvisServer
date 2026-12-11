---
title: "Bring Your Own Tool"
description: "Two ways to extend JARVIS: MCP servers via Data/mcp_servers.json or jarvis mcp CLI with hot-reload, or native tools by editing get_native_tools() in Prompts.py and handlers in executor.py."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Advanced"
---
# Bring Your Own Tool {#byo-tool}

JARVIS supports two distinct paths for adding new capabilities. **MCP is the recommended path** — zero code changes, live hot-reload, and no restart. Native tools require editing two Python files but give deeper access to JARVIS internals.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>For MCP:</strong> Node.js 18+ and <code>pip install mcp</code></li>
              <li><strong>For native:</strong> Python 3.10+ and JARVIS installed</li>
              <li>Basic familiarity with JSON</li>
            </ul>
          </div>
        </div>

## Which path should you pick? {#byo-tool-which-path}

| Scenario | Recommended | Why |
| --- | --- | --- |
| Wrap an API, CLI, or database | **MCP** | Zero code changes, hot-reload, community-maintained servers exist |
| Reuse existing Node/Python MCP server | **MCP** | Plug in via JSON or CLI in 10 seconds |
| Access JARVIS internals (memory, session, HITL) | **Native** | MCP tools run in isolated subprocess and cannot touch JARVIS state |
| Extremely low latency tool (<100ms) | **Native** | MCP adds IPC overhead per call |
| Reversible, stateless operation | **MCP** | Simplest to build and maintain |

If unsure, start with MCP. Only write a native tool when MCP genuinely does not fit.

## Adding an MCP tool (recommended) {#byo-tool-mcp}

MCP tools are external servers that JARVIS spawns as subprocesses. They speak the Model Context Protocol over stdio, SSE, or streamable HTTP. JARVIS exposes every discovered tool to the AgenticBrain as `mcp__<server_name>__<tool_name>`.

### Method 1 — CLI (fastest)

Run these commands from any terminal. If JARVIS is running, changes hot-reload within 2 seconds with zero restart:

```text title="terminal"
jarvis mcp add everything npx @modelcontextprotocol/server-everything
jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx
jarvis mcp add remote_docs https://example.com/mcp/sse -H Authorization="Bearer xxx"
jarvis mcp list
jarvis mcp test github
jarvis mcp disable github
jarvis mcp enable github
jarvis mcp remove github
```

### CLI flags reference

| Flag | Purpose | Applies to |
| --- | --- | --- |
| `-e KEY=VALUE` / `--env KEY=VALUE` | Inject environment variable into subprocess | stdio servers |
| `-H Key=Value` / `--header Key=Value` | HTTP header for remote server | URL servers |
| `--cwd PATH` | Working directory for subprocess | stdio servers |
| `--timeout SECONDS` | Call timeout override | All |
| `--` | Separator before command args that look like flags | stdio servers |

### Method 2 — Edit JSON directly

Edit `Data/mcp_servers.json`. Saved changes auto-hot-reload in background:

```text title="description"
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_xxxxxxxxxxxx"
      },
      "timeout": 60
    },
    "sqlite": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "C:/data/mydb.sqlite"]
    },
    "brave_search": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-brave-search"],
      "env": {
        "BRAVE_API_KEY": "BSAxxxxxxxxxx"
      }
    },
    "remote_docs": {
      "url": "https://example.com/mcp/sse",
      "headers": {
        "Authorization": "Bearer xxx"
      }
    },
    "disabled_server": {
      "command": "npx",
      "args": ["-y", "some-mcp-server"],
      "disabled": true
    }
  }
}
```

### Config field reference

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `command` | string | Yes for stdio | Binary to spawn (e.g., `npx`, `python`, `uvx`) |
| `args` | array | No | Arguments passed to command |
| `env` | object | No | Environment variables for subprocess |
| `url` | string | Yes for HTTP/SSE | Remote server URL (overrides command) |
| `headers` | object | No | HTTP headers (only for URL servers) |
| `cwd` | string | No | Working directory for subprocess |
| `timeout` | integer | No | Call timeout in seconds, default 30 |
| `disabled` | boolean | No | Set `true` to skip loading |

### What happens under the hood

1. **Startup or hot-reload** — `MCPManager` reads `Data/mcp_servers.json`
2. **Spawn subprocess** — each server runs in its own isolated process via `MCPClient` + `AsyncBridge`
3. **JSON-RPC handshake** — `initialize` then `tools/list` discovers schemas
4. **Schema conversion** — each MCP tool becomes a Gemini `FunctionDeclaration`
5. **Namespacing** — exposed to the LLM as `mcp__<server>__<tool>`
6. **Runtime dispatch** — when the agent calls an `mcp__` tool, the executor routes it through `MCPManager` to the correct server

:::success icon=check_circle
**Zero restart required.** `MCPWatcher` polls the config file `mtime` and hot-loads or unloads servers within ~2 seconds. You can add, remove, enable, or disable servers while JARVIS is running.
:::

:::warning icon=warning
**Windows npx resolution.** JARVIS auto-resolves `npx` shims to `node.exe` + `npx-cli.js` and injects `-y` automatically. No `cmd /c` wrappers needed — just pass `npx` and the package name.
:::

## Adding a native tool {#byo-tool-native}

Native tools live inside JARVIS process space. They can access memory, session state, and HITL confirmation gates. Two files need edits: `Prompts.py` to declare the schema and `executor.py` to handle the call.

### Step 1 — Declare the tool schema

Open `core/brain/Processor/Prompts.py` and find the `get_native_tools()` function. Add a new `types.FunctionDeclaration` inside the returned `types.Tool(function_declarations=[...])` list:

```text title="description"
types.FunctionDeclaration(
    name="weather_action",
    description=(
        "[WHEN TO USE]: Fetch current weather for a given city.\n"
        "[WHEN NOT TO USE]: Do not use for historical weather or forecasts beyond today."
    ),
    parameters=types.Schema(
        type=types.Type.OBJECT,
        properties={
            "city": types.Schema(
                type=types.Type.STRING,
                description="City name, e.g. Mumbai or New Delhi"
            ),
            "unit": types.Schema(
                type=types.Type.STRING,
                description="Temperature unit: 'celsius' or 'fahrenheit'"
            )
        },
        required=["city"]
    )
)
```

:::info icon=info
**Return format matters.** The description should start with `[WHEN TO USE]:` and `[WHEN NOT TO USE]:` sections — this is how every existing native tool is documented inside `get_native_tools()`. Following this convention helps the LLM route correctly.
:::

### Step 2 — Register the handler

Open `core/brain/executor.py`. Locate the tool dispatch table (usually a dictionary mapping tool names to callables, referenced by `execute_single_tool_sync` and `execute_tools_parallel`). Add an entry for your new tool:

```text title="description"
def _handle_weather_action(params: dict) -> str:
    city = params.get("city", "").strip()
    unit = params.get("unit", "celsius").strip().lower()
    if not city:
        return "[ERROR] Missing required parameter: city"
    try:
        url = f"https://wttr.in/{city}?format=j1"
        response = requests.get(url, timeout=10)
        data = response.json()
        temp_c = data["current_condition"][0]["temp_C"]
        desc = data["current_condition"][0]["weatherDesc"][0]["value"]
        if unit == "fahrenheit":
            temp_f = round(float(temp_c) * 9 / 5 + 32)
            return f"[OK] {city}: {temp_f}°F, {desc}"
        return f"[OK] {city}: {temp_c}°C, {desc}"
    except Exception as e:
        return f"[ERROR] Weather lookup failed: {e}"


TOOL_HANDLERS = {
    "weather_action": _handle_weather_action,
    "system_controller": _handle_system_controller,
    "file_operations": _handle_file_operations,
}
```

:::warning icon=warning
**The exact dispatch mechanism varies by JARVIS version.** Open `core/brain/executor.py` and look at how `system_controller` is handled — then mirror that same pattern for your new tool. The dispatch table may be a dict, an if/elif chain, or a class method map.
:::

### Step 3 — Restart JARVIS

Unlike MCP tools, native tools are loaded once at module import. After editing both files, restart JARVIS with `Ctrl+C` then `jarvis`. On the next agent loop, the LLM will see `weather_action` in its tool list.

## Conventions and best practices {#byo-tool-conventions}

- **Return format:** Always return a string starting with `[OK]` or `[ERROR]` so the LLM can parse success vs failure.
- **Timeout:** Wrap network calls with explicit `timeout=`. Never let a tool hang the agent loop.
- **Idempotency:** If the tool modifies state, make it reversible when possible.
- **HITL gate:** If the tool is irreversible (sends money, deletes data, sends external messages), it must raise a HITL confirmation before executing.
- **No side effects in schema:** The `parameters` block is pure data description — no logic, no defaults evaluated at schema build time.
- **Naming:** Suffix tool names with `_action` or `_command` to match existing convention (`weather_action`, `email_action`, `image_command`).

## Testing your tool {#byo-tool-test}

Before wiring it into the full agent loop, test the handler standalone:

```text title="terminal"
python -c "from core.brain.executor import _handle_weather_action; print(_handle_weather_action({'city': 'Mumbai', 'unit': 'celsius'}))"
```

If that returns clean output, restart JARVIS and test through the agent:

<div class="demo-quote" style="margin: 12px 0; padding: 12px 14px; background: rgba(255,255,255,0.02); border-left: 2px solid var(--accent); border-radius: 6px; font-family: 'JetBrains Mono', monospace; font-size: 0.82rem; color: var(--text-dim); font-style: italic; line-height: 1.5;">"Jarvis, what's the weather in Mumbai?"</div>

Open the Agent Panel — you should see `weather_action` execute and return the observation. If it does not appear, verify the tool name in `get_native_tools()` matches the key in your handler dispatch exactly.

:::success icon=check_circle
**MCP tools auto-appear.** If you chose the MCP path, you do not need to touch `Prompts.py` or `executor.py` — the tool appears as `mcp__<server>__<tool>` automatically after a hot-reload.
:::
