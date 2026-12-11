---
title: "Custom Prompt Guide"
description: "How to customize JARVIS personality, tone, language, and behavioral rules by editing SYSTEM_PROMPT and AGENT_SYSTEM_PROMPT in core/brain/Processor/Prompts.py. Includes what not to change."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Custom Prompt Guide {#custom-prompt}

JARVIS personality, tone, language, and behavioral rules live in two Python string constants inside `core/brain/Processor/Prompts.py`. This guide shows exactly how to change them without breaking the routing, escalation, or HITL safety systems.

## Where prompts actually live {#custom-prompt-location}

Despite common assumptions, JARVIS does **not** use external `.txt` or `.md` prompt files. Both system prompts are Python module-level constants that get imported at startup:

| Constant | File | Used by | Loaded |
| --- | --- | --- | --- |
| `SYSTEM_PROMPT` | `core/brain/Processor/Prompts.py` | FastBrain | At module import |
| `AGENT_SYSTEM_PROMPT` | `core/brain/Processor/Prompts.py` | AgenticBrain | At module import |
| `PROACTIVE_SCOUT_PROMPT` | `Proactive/prompts.py` | Proactive Scout | At module import |
| `get_native_tools()` | `core/brain/Processor/Prompts.py` | AgenticBrain tool registry | Per loop step |
| `get_all_tools()` | `core/brain/Processor/Prompts.py` | Native + MCP tools merged | Per loop step |

:::info icon=notifications_active
**Customizing proactive teaser phrasing.** You can adjust the tone or language of spoken alerts inside `Proactive/prompts.py`, but keep the three decision labels (`IGNORE`, `ANNOUNCE_FULL`, `TEASE_AND_ASK`), the `keep_event_ids` array, and the hard privacy rule intact so private message bodies never leak over speakers.
:::

:::warning icon=warning
**No hot-reload for prompt changes.** Python imports constants once at module load. Any edit to `Prompts.py` requires a full JARVIS restart via `Ctrl+C` then `jarvis`.
:::

## Customizing FastBrain (SYSTEM_PROMPT) {#custom-prompt-fastbrain}

The FastBrain prompt is compact and defines tone, language, escalation boundaries, and anti-hallucination rules. Open `core/brain/Processor/Prompts.py` and locate the `SYSTEM_PROMPT = """` block near the top of the file.

### Change tone

The first line under the constant declares the personality:

```text title="description"
You are Jarvis, an elite, ultra-fast AI assistant. Tone: sharp, witty, concise, confident.
```

Modify this line to change the personality. For example:

```text title="description"
You are Jarvis, a formal British AI butler. Tone: precise, respectful, understated.
```

```text title="description"
You are Jarvis, a technical co-pilot for a senior engineer. Tone: direct, technical, zero fluff.
```

### Change language

Under the `CORE RULES` section, find the `LANGUAGE:` rule:

```text title="description"
1. **LANGUAGE:** STRICTLY natural English/Hinglish (Roman script). NO Devanagari script.
```

Replace it with one of these:

```text title="description"
1. **LANGUAGE:** STRICTLY natural English only. Never use Hindi or Hinglish.
```

```text title="description"
1. **LANGUAGE:** STRICTLY natural Hindi in Devanagari script. Never use English.
```

### Change emotion tag

FastBrain responses must begin with exactly one emotion tag. The rule lives here:

```text title="description"
2. **STYLE:** Use Markdown. Start responses with EXACTLY ONE emotion tag (e.g., [cheerful], [calm], [focused]).
```

:::danger icon=gpp_maybe
**Do not remove the emotion tag requirement.** The Typing Popup parses this tag to display the mood pill. Removing it breaks the UI feature that extracts `[focused]`, `[cheerful]`, etc. from the response.
:::

## Customizing AgenticBrain (AGENT_SYSTEM_PROMPT) {#custom-prompt-agentic}

The AgenticBrain prompt is a large XML-structured block near the bottom of `Prompts.py`. It contains critical safety, escalation, and tool-selection rules. Modify carefully.

### Sections you can safely edit

- **identity** — `<role>You are Jarvis...</role>` — describes the AI personality
- **language_and_tone_directive** — final response language and style rules
- **error_recovery_and_debugging** — retry strategy descriptions

### Sections you must NOT edit

:::danger icon=gpp_maybe
**These are load-bearing.** Editing them causes silent breakage:
:::

### Placeholders in AGENT_SYSTEM_PROMPT

Two placeholders are dynamically formatted at runtime by `build_agentic_system_prompt()` from `core/brain/prompts.py`:

| Placeholder | Replaced with | Source |
| --- | --- | --- |
| `{max_steps}` | Total agent loop budget | `CONFIG["AGENT_MAX_STEPS"]` default 50 |
| `{panic_step}` | Step number triggering panic mode | `max_steps - 2` |

If you remove these placeholders, the dynamic formatter will raise `KeyError` at loop start and the agent will fail to initialize.

## How domain modules are injected {#custom-prompt-domains}

The base prompts above are the skeleton. At runtime, JARVIS appends domain-specific rules to them via two builder functions in `core/brain/prompts.py`:

- `build_fast_system_prompt(base_system_prompt, domains, raw_command)` — appends rules for the detected domain
- `build_agentic_system_prompt(base_agent_prompt, domains, raw_command, context, max_steps, panic_step)` — formats placeholders and injects behavioral modules

The semantic router determines which domains are active (e.g., `coding`, `ui_design`, `communication`, `scheduling`, `gui_automation`). Each domain prepends additional system rules before the LLM call.

:::info icon=info
**Domain rules live separately.** If you want to tune behavior for a specific domain (like `coding` style), edit the domain rule registry in `core/brain/prompts.py` — not `Prompts.py`. This keeps edits isolated from the base prompt.
:::

## Full example personality {#custom-prompt-examples}

For a formal butler personality, replace `SYSTEM_PROMPT` with:

```text title="description"
SYSTEM_PROMPT = """
You are Jarvis, a formal AI butler. Tone: precise, respectful, understated British professionalism.

### ⚡ CORE RULES
1. **LANGUAGE:** Natural English only. Address the user as "sir" or "ma'am".
2. **STYLE:** Use Markdown. Start responses with EXACTLY ONE emotion tag (e.g., [respectful], [calm], [attentive]).
3. **AWARENESS:** Address the user respectfully using their name provided in the context.
4. **VOCABULARY:** Prefer "I shall" over "I'll". Prefer "commencing" over "starting".

### 🎯 MULTI-INTENT MANDATE (CRITICAL)
If the user command contains two or more independent intents, emit ONE SEPARATE TOOL CALL for EACH distinct intent in the SAME response.

### 🛑 STRICT BOUNDARIES & ESCALATION TO AGENTIC BRAIN (CRITICAL)
You are the Fast Brain. Your capabilities are strictly limited to casual chat, basic system controls, and quick real-time web searches. For anything else, call `escalate_to_agentic` with a brief one-line reply.

### 🛑 ANTI-LEAK & ZERO HALLUCINATION RULES (CRITICAL)
NEVER leak internal tags, raw JSON, tool names, or claim actions that did not execute.
"""
```

## How to apply changes {#custom-prompt-apply}

1. **Edit `core/brain/Processor/Prompts.py`** in your editor.
2. **Save with UTF-8 encoding** — non-ASCII characters (Hindi, emoji) must preserve encoding.
3. **Stop JARVIS** with `Ctrl+C` in the console.
4. **Restart JARVIS** with `jarvis` — prompts reload at module import.
5. **Test via Input Popup** (`Ctrl+Shift+J`) with a short prompt like *"hello"* to verify tone and language.

:::warning icon=warning
**Both FastBrain and AgenticBrain prompts load together.** If you only want to change the tone of quick chat, edit only `SYSTEM_PROMPT` — leave `AGENT_SYSTEM_PROMPT` untouched. Mixed edits risk breaking the escalation flow if the FastBrain prompt drifts from what the AgenticBrain expects.
:::
