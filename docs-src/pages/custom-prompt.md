---
title: "Custom Prompt Guide"
description: "Customize JARVIS OS Agent v3.0 personality, tone, language, and domain behaviors across core/brain/Processor/Prompts.py and the modular core/brain/prompts/ package (including screen_canvas, gui_automation, ui_design, and proactive_hitl)."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Custom Prompt Guide {#custom-prompt}

JARVIS splits prompting between two core Python files — `SYSTEM_PROMPT` and `AGENT_SYSTEM_PROMPT` in `core/brain/Processor/Prompts.py` — and a **modular domain prompt package** under `core/brain/prompts/` that injects specialized rules dynamically based on the semantic router's detected domains.

## Where prompts actually live {#custom-prompt-location}

| Constant / Function | Location | Used by | Loaded |
| --- | --- | --- | --- |
| `SYSTEM_PROMPT` | `core/brain/Processor/Prompts.py` | FastBrain | At import |
| `AGENT_SYSTEM_PROMPT` | `core/brain/Processor/Prompts.py` | AgenticBrain | At import |
| `build_fast_system_prompt()` | `core/brain/prompts/__init__.py` | FastBrain (appends `creator_identity` when triggered) | Per turn |
| `build_agentic_system_prompt()` | `core/brain/prompts/__init__.py` | AgenticBrain (injects domain modules + `proactive_hitl`) | Per loop start |
| `PROACTIVE_SCOUT_PROMPT` | `Proactive/prompts.py` | Proactive Scout | At import |

### Modular domain prompt registry (`core/brain/prompts/`) {#custom-prompt-domains}

Instead of dumping every rule into one giant system prompt on every call, `core/brain/prompts/__init__.py` maps each detected domain inside `DOMAIN_PROMPT_REGISTRY` and injects matching modules inside `<active_domain_modules>...</active_domain_modules>`:

| Domain key(s) in `VALID_PROMPT_DOMAINS` | Module file | Constant |
| --- | --- | --- |
| `creator_identity` | `core/brain/prompts/creator_prompt.py` | `CREATOR_IDENTITY_PROMPT` |
| `coding`, `ui_design` | `core/brain/prompts/coding_prompt.py` | `CODING_ARCHITECT_PROMPT` |
| `gui_automation` | `core/brain/prompts/gui_prompt.py` | `GUI_AUTOMATION_PROMPT` |
| `screen_canvas` | `core/brain/prompts/canvas_prompt.py` | `SCREEN_CANVAS_PROMPT` |
| `communication`, `scheduling`, `lifestyle` | `core/brain/prompts/communication_schedule_prompt.py` | `COMMUNICATION_SCHEDULE_PROMPT` |
| `research_memory` | `core/brain/prompts/research_memory_prompt.py` | `RESEARCH_MEMORY_PROMPT` |
| `system_mobile` | `core/brain/prompts/system_mobile_prompt.py` | `SYSTEM_MOBILE_PROMPT` |
| *(dynamic on proactive triggers)* | `core/brain/prompts/proactive_prompt.py` | `PROACTIVE_HITL_PROMPT` |

Five domains belong to `BEHAVIORAL_DOMAINS`: `coding`, `ui_design`, `scheduling`, `communication`, and `lifestyle`. When `[PROACTIVE EVENT TRIGGER]` or `[CONFIRMED PROACTIVE TASK DETAILS]` appears in the mission or context, `PROACTIVE_HITL_PROMPT` is automatically appended.

:::info icon=notifications_active
**Customizing proactive phrasing.** You can adjust spoken teaser tone or language inside `Proactive/prompts.py`, while preserving all four routing decision labels (`IGNORE`, `ANNOUNCE_FULL`, `SYSTEM_ALERT`, `TEASE_AND_ASK`), event ID filtering, and the rule that private bodies/OTPs are never spoken aloud without confirmation.
:::

:::warning icon=warning
**Restart required.** Python imports prompt constants once at module load. After saving any edit inside `Prompts.py` or `core/brain/prompts/`, restart JARVIS (`Ctrl+C` or Tray → Exit, then `jarvis`).
:::

## Customizing FastBrain (`SYSTEM_PROMPT`) {#custom-prompt-fastbrain}

Open `core/brain/Processor/Prompts.py` and edit `SYSTEM_PROMPT` to tune personality, formality, verbosity, or language style (for example English-only vs. Hinglish mixed-script). Keep these load-bearing conventions intact:

- **Single leading `[emotion]` tag** (e.g., `[cheerful]`, `[calm]`, `[focused]`) — `FastHudPill`, `TypingPopup`, and `ContextPacingController` parse this tag for mood pills and pacing cues.
- **Voice-first conciseness** — keep replies crisp so Deepgram Flux 48kHz streaming TTS sounds natural without reading raw markup or giant lists aloud.
- **Multi-intent &amp; escalation boundaries** — preserve FastBrain's rules for emitting separate tool calls on independent quick intents and calling `escalate_to_agentic` when a task needs multi-step execution.
- **Anti-leak rules** — keep the instruction never to expose internal XML tags, raw JSON, or fake tool completion claims.

## Customizing AgenticBrain (`AGENT_SYSTEM_PROMPT`) {#custom-prompt-agentic}

### Safe sections to edit

- Identity and persona wording (`<role>...`)
- Response tone and preferred language instructions
- Style guidelines for explanations and summaries

### Load-bearing placeholders — do NOT remove

`build_agentic_system_prompt()` calls `.format(max_steps=max_steps, panic_step=panic_step)` on `AGENT_SYSTEM_PROMPT` at runtime:

| Placeholder | Replaced with | Source |
| --- | --- | --- |
| `{max_steps}` | Maximum Agentic loop steps | `CONFIG["AGENT_MAX_STEPS"]` (default **`200`**, clamped `10`–`200`) |
| `{panic_step}` | Panic/wrap-up threshold | `max_steps - 2` (`198` at default `200`) |

:::danger icon=gpp_maybe
Removing `{max_steps}` or `{panic_step}` causes a `KeyError` when AgenticBrain starts. Keep both placeholders and the closing `</agent_system_prompt>` tag intact — `build_agentic_system_prompt()` inserts `<active_domain_modules>` directly before `</agent_system_prompt>`.
:::

## Tuning domain modules cleanly {#custom-prompt-tuning}

To adjust specialized workflows without risking base prompt regressions, edit only the targeted file inside `core/brain/prompts/`:

- **Desktop GUI behavior:** edit `core/brain/prompts/gui_prompt.py` (Auto-Observe, `sequence`, `[SAFETY_BRAKE]`, `TEXT_ONLY_GUI`).
- **Visual overlays &amp; SVG 1.2 Tiny:** edit `core/brain/prompts/canvas_prompt.py` (palette, anchors, widget defaults).
- **Messaging &amp; calendar formats:** edit `core/brain/prompts/communication_schedule_prompt.py` (WhatsApp numeric phone rules, date formats, contact lookup order).
- **Memory &amp; vault rules:** edit `core/brain/prompts/research_memory_prompt.py` (`search_memory` rules, `vault` skip rules).

## How to apply and test changes {#custom-prompt-apply}

1. **Save edited `.py` files as UTF-8** so Hindi, Hinglish, or special characters stay intact.
2. **Verify syntax quickly** before relaunching:

```powershell title="terminal"
python -m py_compile core/brain/Processor/Prompts.py core/brain/prompts/__init__.py
```

3. **Restart JARVIS** and launch with `jarvis --verbose` (`-v`) to confirm injected domain modules (`Prompts Injected into Agentic Brain: [...]`) appear as expected.
4. **Test with `Ctrl+Shift+J`** (FastBrain casual prompt plus an Agentic domain task) to verify tone, emotion tags, and tool calls.