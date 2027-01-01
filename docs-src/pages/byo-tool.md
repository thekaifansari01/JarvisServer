---
title: "Bring Your Own Tool"
description: "Extend JARVIS OS Agent v3.0 via hot-reload MCP servers (Data/mcp_servers.json or jarvis mcp add with timeout flags) or native Python tools registered in Prompts.py and TOOL_REGISTRY in core/brain/executor.py."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Advanced"
---
# Bring Your Own Tool {#byo-tool}

JARVIS gives you two ways to add new capabilities. **MCP is the recommended default** — zero Python edits, isolated subprocesses, and 2-second live hot-reload. Write a **native tool** only when you need direct access to JARVIS runtime internals (memory, ZMQ HITL cards, overlays, or zero-IPC latency).

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>For MCP:</strong> Node.js 18+ for <code>npx</code> servers (<code>mcp</code> is already included in <code>requirements.txt</code>)</li>
      <li><strong>For native tools:</strong> Python 3.11 (64-bit) and JARVIS source checkout</li>
      <li>Basic familiarity with JSON (and Python for native tools)</li>
    </ul>
  </div>
</div>

## Which path should you pick? {#byo-tool-which-path}

| Scenario | Recommended | Why |
| --- | --- | --- |
| Wrap an API, database, SaaS, or CLI | **MCP** | Zero core edits, live hot-reload, reusable ecosystem |
| Reuse an existing Node/Python MCP server | **MCP** | One CLI command or JSON block |
| Access internal state (ZMQ HITL, overlays, session objects) | **Native** | Runs inside JARVIS's process space |
| Tight visual/UI coupling (like `gui_controller` or `screen_canvas`) | **Native** | Shares window handles and overlay transport |

## Adding an MCP tool (recommended) {#byo-tool-mcp}

`MCPManager` auto-creates `Data/mcp_servers.json` on first launch, connects servers in parallel over `stdio`, streamable HTTP, or SSE, and exposes every discovered tool (including zero-argument tools) to AgenticBrain as `mcp__<server>__<tool>`.

### Method 1 — CLI (live hot-reload)

```powershell title="terminal"
jarvis mcp add everything npx @modelcontextprotocol/server-everything
jarvis mcp add github npx @modelcontextprotocol/server-github -e GITHUB_PERSONAL_ACCESS_TOKEN=ghp_xxx
jarvis mcp add remote_docs [https://example.com/mcp/sse](https://example.com/mcp/sse) -H Authorization="Bearer xxx"
jarvis mcp list
jarvis mcp test github --timeout 180
jarvis mcp disable github
jarvis mcp enable github
jarvis mcp remove github
```

### CLI flags reference

| Flag | Purpose | Applies to |
| --- | --- | --- |
| `-e K=V` / `--env K=V` | Passes environment variable to subprocess | `stdio` servers |
| `-H K=V` / `--header K=V` | Passes HTTP header (also accepts `K:V`) | URL servers |
| `--cwd <dir>` | Working directory for subprocess | `stdio` servers |
| `--timeout <sec>` | Startup handshake timeout override (min `5s`) | All |
| `--call-timeout <sec>` | Per-tool execution timeout override (min `5s`) | All |
| `--max-timeout <sec>` | Activity-aware timeout ceiling (min `5s`; defaults allow up to `300s` for `npx`/`uvx` first-run downloads) | All |
| `--` | Separator before server args that start with `-` | All |

### Method 2 — Edit `Data/mcp_servers.json`

Changes written directly to `Data/mcp_servers.json` hot-reload automatically within roughly 2 seconds:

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
    "remote_docs": {
      "url": "[https://example.com/mcp/sse](https://example.com/mcp/sse)",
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

### What happens under the hood

1. `MCPManager` watches `Data/mcp_servers.json` (`mtime_ns` + size) every 2 seconds.
2. Each enabled server connects via `MCPClient` + `AsyncBridge`.
3. `ToolBridge.convert_mcp_tools()` registers tool declarations namespaced as `mcp__<server>__<tool>`.
4. `MCPManager.get_router_hint()` and `get_prompt_summary()` keep the semantic router and AgenticBrain aware of active MCP servers.
5. `ToolBridge.format_tool_result()` catches both structured and text-formatted MCP errors so failures return cleanly as `Observation: [ERROR] [MCP:<server>] ...`.

## Adding a native tool {#byo-tool-native}

AgenticBrain currently registers **19 native tools** inside `TOOL_REGISTRY` in `core/brain/executor.py` (while FastBrain uses its focused subset of up to 5 tools inside `core/brain/Processor/FastBrain.py`). Adding a native Agentic tool takes two edits plus a restart:

### Step 1 — Declare the tool schema

Open `core/brain/Processor/Prompts.py` and locate `get_native_tools()`. Add a new tool declaration matching the exact schema format used by the existing native tools (such as `clipboard_action` or `calendar_action`). Include clear usage guidance describing when to call the tool, when not to call it, parameter descriptions, and required fields.

### Step 2 — Implement and register the handler in `core/brain/executor.py`

Write a `handle_<name>(params: dict)` function and register it inside **`TOOL_REGISTRY`** (used by `execute_single_tool_sync`, `execute_tools_parallel`, and `execute_tool_calls_batch`):

```python title="core/brain/executor.py"
def handle_weather_action(weather_cmd: dict) -> str:
    city = str(weather_cmd.get("city") or "").strip()
    unit = str(weather_cmd.get("unit") or "celsius").strip().lower()
    if not city:
        return "Observation: [ERROR] Missing required parameter: city"
    try:
        resp = requests.get(f"[https://wttr.in/](https://wttr.in/){city}?format=j1", timeout=10)
        resp.raise_for_status()
        data = resp.json()
        current = data["current_condition"][0]
        temp_c = current["temp_C"]
        desc = current["weatherDesc"][0]["value"]
        if unit == "fahrenheit":
            temp_f = round(float(temp_c) * 9 / 5 + 32)
            return f"Observation: {city}: {temp_f} F, {desc}"
        return f"Observation: {city}: {temp_c} C, {desc}"
    except Exception as exc:
        return f"Observation: [ERROR] Weather lookup failed: {exc}"
```

Add `"weather_action": handle_weather_action` to the `TOOL_REGISTRY` dict in `core/brain/executor.py`.

:::info icon=info
**Smart batch execution.** `execute_tool_calls_batch()` runs non-visual native and MCP tools concurrently while keeping visual tools (`gui_controller`, `screen_canvas`) sequenced safely in order. If your tool needs to attach images inline for a vision model, return a dictionary containing `"observation"` (text) and `"data"` (list of image payloads), matching how `gui_controller` and `screen_canvas` return visual frames.
:::

### Step 3 — Update routing hints (optional) &amp; restart

If your tool belongs to a specialized domain, update `infer_domains_from_command()` in `core/brain/prompts/__init__.py` and add concise instructions in the corresponding domain module. Because native tools load at startup, restart JARVIS (`Ctrl+C` or Tray → Exit, then `jarvis`).

## Conventions and best practices {#byo-tool-conventions}

- **Clear observations:** Start returned errors with `Observation: [ERROR]` so `AgenticBrain`'s `_is_failure_prefix()` and UI status badges detect failures accurately.
- **Explicit timeouts:** Always pass `timeout=` on HTTP/network calls and subprocesses.
- **HITL consent gates:** Route irreversible external actions (outgoing messages, SMS, calls) through `request_action_confirmation()` so the Agent Panel ZMQ confirmation card cannot be bypassed.
- **Safe naming:** Match existing tool naming (`<domain>_action` or `<domain>_command`).

## Testing your tool {#byo-tool-test}

Test the handler directly from PowerShell before restarting the full loop:

```powershell title="terminal"
python -c "from core.brain.executor import handle_weather_action; print(handle_weather_action({'city': 'Mumbai', 'unit': 'celsius'}))"
```

Then restart JARVIS and test end-to-end with `Ctrl+Shift+J` or voice while watching the Agent Panel (or `jarvis --verbose`).