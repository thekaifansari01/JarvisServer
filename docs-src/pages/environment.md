---
title: "Environment Configuration"
description: "Complete v3.0 .env reference for JARVIS OS Agent: required core keys, Fast Brain GUI & Live Vision settings, Deepgram Nova-3 STT and Flux TTS controls, memory/RAG tuning, local LLMs, and supported OpenAI-compatible providers."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Beginner"
---
# Environment Configuration {#environment}

All API keys and runtime tuning live in a single `.env` file at the repository root. Copy `.env.example` to `.env` and fill in the providers you use. During `jarvis update`, any newly introduced keys from `.env.example` are merged into your `.env` automatically without overwriting existing values.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Text editor</strong> (VS Code or Notepad)</li>
      <li><strong>At least one OpenAI-compatible LLM key</strong> (Groq, OpenRouter, Gemini, OpenAI, or local Ollama)</li>
      <li><strong>Optional:</strong> One <code>DEEPGRAM_API_KEY</code> for both Nova-3 STT and Flux TTS (Edge-TTS works with zero key)</li>
    </ul>
  </div>
</div>

<div class="interactive-widget env-builder" data-widget="env-builder">
  <div class="widget-head">
    <div>
      <div class="widget-eyebrow">{{icon:settings}}Interactive Generator</div>
      <h3>Build your <code>.env</code> in seconds</h3>
    </div>
    <div class="widget-actions">
      <button type="button" class="widget-btn" data-env-copy>{{icon:content_copy}}<span>Copy .env</span></button>
      <button type="button" class="widget-btn primary" data-env-download>{{icon:download}}<span>Download .env</span></button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">LLM Provider</span>
    <div class="widget-chips" role="tablist" aria-label="Select LLM provider">
      <button type="button" class="widget-chip active" data-env-provider="groq">Groq (Free Tier)</button>
      <button type="button" class="widget-chip" data-env-provider="openrouter">OpenRouter</button>
      <button type="button" class="widget-chip" data-env-provider="gemini">Gemini</button>
      <button type="button" class="widget-chip" data-env-provider="ollama">Ollama (Local)</button>
      <button type="button" class="widget-chip" data-env-provider="lmstudio">LM Studio (Local)</button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">Optional Modules</span>
    <div class="widget-toggles">
      <label class="widget-check"><input type="checkbox" data-env-mod="voice" checked /><span>Deepgram Nova-3 STT + Flux TTS</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="tavily" checked /><span>Tavily Web Search</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="proactive" checked /><span>Proactive Scout</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="telegram" /><span>Telegram Personal + Bot</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="image" /><span>Image Generation</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="azure" /><span>Azure Wake Word (Offline .table)</span></label>
    </div>
  </div>
  <div class="widget-output">
    <div class="widget-output-bar"><span>.env · live preview</span><span class="widget-meta" data-env-meta>Cloud · 4 modules</span></div>
    <pre><code data-env-code></code></pre>
  </div>
</div>

## Required variables {#env-required}

These six core LLM key groups are checked by `validate_config()` and `jarvis doctor`. You can reuse the same provider key and endpoint across Fast Brain, Semantic Router, LTM Extraction, and Proactive Agent.

| Variable | Default in `.env.example` | Purpose |
| --- | --- | --- |
| `FAST_BRAIN_API_KEY` | — | FastBrain LLM key (also used directly by Live Vision Co-Pilot) |
| `FAST_BRAIN_MODEL` | `llama-3.3-70b-versatile` | FastBrain model name (set a vision-capable model for Live Vision) |
| `FAST_BRAIN_ENDPOINT` | `https://api.groq.com/openai/v1` | FastBrain OpenAI-compatible base URL |
| `ROUTER_API_KEY` | — | Semantic Router key |
| `ROUTER_MODEL` | `llama-3.3-70b-versatile` | Semantic Router model |
| `ROUTER_ENDPOINT` | `https://api.groq.com/openai/v1` | Semantic Router base URL |
| `LTM_EXTRACTION_API_KEY` | — | Memory extraction and reconciliation key (`MEMORY_SUMMARY_*` falls back here) |
| `LTM_EXTRACTION_MODEL` | `llama-3.3-70b-versatile` | Extraction model |
| `LTM_EXTRACTION_ENDPOINT` | `https://api.groq.com/openai/v1` | Extraction base URL |
| `PROACTIVE_API_KEY` | — | Proactive Scout key |
| `PROACTIVE_MODEL` | `llama-3.3-70b-versatile` | Proactive Scout model |
| `PROACTIVE_ENDPOINT` | `https://api.groq.com/openai/v1` | Proactive Scout base URL |
| `PRIMARY_API_KEY` | — | AgenticBrain primary LLM key |
| `PRIMARY_BASE_URL` | `https://api.openai.com/v1` | Primary OpenAI-compatible base URL |
| `PRIMARY_MODEL` | `gpt-4o-mini` | Primary Agentic model |
| `FALLBACK_API_KEY` | — | AgenticBrain fallback LLM key |
| `FALLBACK_BASE_URL` | `https://api.openai.com/v1` | Fallback OpenAI-compatible base URL |
| `FALLBACK_MODEL` | `gpt-4o-mini` | Fallback Agentic model |

## Optional variables {#env-optional}

### Identity, Fast Brain, GUI & Live Vision {#env-fast-gui-vision}

| Variable | Default | Purpose |
| --- | --- | --- |
| `USER_NAME` | `Sir` (in code) | Name used for greeting, context, and STT self-name awareness |
| `FAST_BRAIN_THINKING_ENABLED` | `false` | Enables reasoning mode on supported FastBrain models |
| `FAST_BRAIN_MAX_TOKENS` | `3072` | FastBrain response token cap (`512`–`8192`) |
| `FAST_GUI_ENABLED` | `true` | Enables prewarmed fast GUI reflex loop inside FastBrain |
| `FAST_GUI_MAX_STEPS` | `6` | Maximum FastBrain GUI steps per command (`1`–`10`) |
| `FAST_GUI_VISION_MODE` | `auto` | `auto`, `on`, or `off` for FastBrain GUI screenshots |
| `FAST_LOCAL_REFLEX_ENABLED` | `true` | Enables instant zero-LLM local reflexes (volume, brightness, open/close apps, canvas clear) |
| `FAST_PREWARM_ENABLED` | `true` | Prewarms foreground UI snapshot on hotkey summon |
| `JARVIS_UI_SFX` | `true` | Enables synthesized micro sound effects across popups and overlays |
| `PRIMARY_THINKING_ENABLED` | `true` | Enables reasoning mode on primary Agentic provider |
| `FALLBACK_THINKING_ENABLED` | `true` | Enables reasoning mode on fallback Agentic provider |
| `AGENT_MAX_STEPS` | `200` | Maximum AgenticBrain loop steps (`10`–`200`) |
| `GUI_VISION_MODE` | `auto` | `auto`, `on`, or `off` for Agentic GUI automation |
| `LIVE_VISION_ENABLED` | `true` | Enables Live Screen Vision Co-Pilot (uses `FAST_BRAIN_MODEL` directly) |
| `LIVE_VISION_TTL_SECONDS` | `90` | Auto-expiry duration for Live Vision mode (`20`–`600` seconds) |

### Voice: Deepgram Nova-3 STT & Flux TTS {#env-voice}

A single `DEEPGRAM_API_KEY` powers both **Deepgram Nova-3 STT** and **Deepgram Flux TTS**. If it is left empty, STT is disabled and TTS automatically falls back to **Edge-TTS**.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DEEPGRAM_API_KEY` | — | Shared key for Nova-3 STT streaming and Flux TTS streaming |
| `DEEPGRAM_MODEL` | `nova-3` | Deepgram streaming STT model |
| `DEEPGRAM_LANGUAGE` | `multi` | Multilingual recognition mode |
| `DEEPGRAM_LANGUAGE_HINTS` | `en,hi` | Comma-separated language hints for Hinglish accuracy |
| `DEEPGRAM_KEYTERMS_ENABLED` | `true` | Boosts active window terms, core vocab, and user/entity hints |
| `STT_NORMALIZE_DEVANAGARI` | `true` | Romanizes Devanagari/Indic output into clean Hinglish |
| `STT_MIN_CONFIDENCE` | `0.50` | Minimum confidence gate to reject hallucinated transcripts (`0.0`–`0.95`) |
| `STT_MIN_VOICED_S` | `0.14` | Minimum voiced speech duration in seconds (`0.0`–`1.0`) |
| `DEEPGRAM_TTS_MODEL` | `flux-vikram-hi` | Deepgram Flux TTS voice model |
| `DEEPGRAM_TTS_SAMPLE_RATE` | `48000` | PCM output sample rate (`8000`, `16000`, `24000`, `32000`, or `48000`) |
| `DEEPGRAM_TTS_SPEED` | `1.0` | Base speech speed (`0.70`–`1.30`, rounded to `0.05` steps) |
| `DEEPGRAM_TTS_EXPRESSIVITY` | `0` | Expressivity adjustment (`-2` to `2`) |
| `DEEPGRAM_TTS_NORMALIZE_VOLUME` | `true` | Enables server-side volume normalization |
| `DEEPGRAM_TTS_CONTEXT_ENABLED` | `true` | Enables conversation context tracking in `ContextPacingController` |
| `DEEPGRAM_TTS_DYNAMIC_SPEED_ENABLED` | `false` | Adjusts speech speed dynamically from emotion/turn length when `true` |
| `DEEPGRAM_TTS_STREAMING_ENABLED` | `true` | Streams tokens directly into Flux TTS WebSocket |
| `DEEPGRAM_TTS_PREWARM_ENABLED` | `true` | Keeps Flux TTS WebSocket warm before first utterance |
| `EDGE_TTS_VOICE` | `hi-IN-MadhurNeural` | Fallback voice used when Deepgram TTS is unavailable |

Additional advanced STT/VAD and TTS timing variables supported in `core/brain/config.py` include `DEEPGRAM_ENDPOINTING_MS` (`300`), `DEEPGRAM_CONNECT_TIMEOUT` (`4.0`), `DEEPGRAM_FINALIZE_TIMEOUT` (`1.1`), `DEEPGRAM_TTS_KEEPALIVE_S` (`25.0`), `DEEPGRAM_TTS_CONNECT_TIMEOUT` (`4.0`), `DEEPGRAM_TTS_FIRST_AUDIO_TIMEOUT` (`2.8`), `DEEPGRAM_TTS_SESSION_MAX_AGE_S` (`3120.0`), `STT_VAD_START_THRESHOLD` (`0.55`), `STT_VAD_END_THRESHOLD` (`0.28`), `STT_VAD_FOLLOWUP_THRESHOLD` (`0.64`), `STT_VAD_WAKE_THRESHOLD` (`0.42`), `STT_VAD_HANGOVER_MS` (`256`), `STT_SILENCE_SHORT_S` (`0.58`), `STT_SILENCE_MEDIUM_S` (`0.80`), `STT_SILENCE_LONG_S` (`1.05`), `STT_SILENCE_DG_ACCEL_S` (`0.36`), `STT_MAX_WAIT_S` (`4.5`), `STT_MAX_DURATION_S` (`28.0`), `STT_POST_TTS_GUARD_S` (`0.26`), `STT_PREROLL_MS` (`576`), and `STT_HIGHPASS_HZ` (`75.0`).

### Search, Image Generation, Messaging & Tuning {#env-integrations}

| Variable | Default | Purpose |
| --- | --- | --- |
| `TAVILY_API_KEY` | — | Real-time web search |
| `GEMINI_API_KEY` | — | Optional Gemini key for search/research helpers |
| `IMAGE_GEN_API_KEY` | — | Mandatory only if using image generation |
| `IMAGE_GEN_MODEL` | `dall-e-3` | Image generation model |
| `IMAGE_GEN_ENDPOINT` | `https://api.openai.com/v1` | OpenAI-compatible image endpoint |
| `FLUX_IMAGE_MODEL` | `black-forest-labs/FLUX.1-schnell` | Optional Flux image model override |
| `AI_HORDE_IMAGE_MODEL` | `AlbedoBase XL (SDXL)` | Optional AI Horde fallback model |
| `DEEP_RESEARCH_TIMEOUT` | `420` | Deep research timeout in seconds |
| `TELEGRAM_API_ID` | — | Telegram personal account API ID |
| `TELEGRAM_API_HASH` | — | Telegram personal account API hash |
| `TELEGRAM_BOT_USERNAME` | — | Optional Telegram remote bot username |
| `API_BASE_URL` | `https://jarvis-os-agent.vercel.app` | Base API URL (default works as-is) |
| `JARVIS_MOBILE_PORT` | `8090` | Mobile Bridge HTTP/WS port |
| `MEMORY_RAW_RETENTION_DAYS` | `2` | Days to retain raw chat logs before summary rollup |
| `MEMORY_SUMMARY_RETENTION_DAYS` | `15` | Days to retain daily chat summaries |
| `MEMORY_SUMMARY_MIN_MESSAGES` | `5` | Minimum messages required to generate a daily summary |
| `RAG_CHUNK_SIZE` / `RAG_CHUNK_OVERLAP` | `1500` / `200` | Local RAG chunking parameters |
| `RAG_TOP_K` / `RAG_RECENCY_BOOST` | `15` / `0.2` | Local RAG retrieval depth and recency weighting |

`MEMORY_SUMMARY_API_KEY`, `MEMORY_SUMMARY_MODEL`, and `MEMORY_SUMMARY_ENDPOINT` can also be set separately; when omitted they automatically reuse `LTM_EXTRACTION_*`.

## Using local LLMs {#env-local-llm}

To run completely offline without external LLM calls, point all six core OpenAI-compatible groups (`PRIMARY_*`, `FALLBACK_*`, `FAST_BRAIN_*`, `ROUTER_*`, `LTM_EXTRACTION_*`, and `PROACTIVE_*`) to your local server:

```env title=".env"
PRIMARY_API_KEY=ollama
PRIMARY_BASE_URL=http://localhost:11434/v1
PRIMARY_MODEL=llama3.1

FALLBACK_API_KEY=ollama
FALLBACK_BASE_URL=http://localhost:11434/v1
FALLBACK_MODEL=llama3.1

FAST_BRAIN_API_KEY=ollama
FAST_BRAIN_ENDPOINT=http://localhost:11434/v1
FAST_BRAIN_MODEL=llama3.1

ROUTER_API_KEY=ollama
ROUTER_ENDPOINT=http://localhost:11434/v1
ROUTER_MODEL=llama3.1

LTM_EXTRACTION_API_KEY=ollama
LTM_EXTRACTION_ENDPOINT=http://localhost:11434/v1
LTM_EXTRACTION_MODEL=llama3.1

PROACTIVE_API_KEY=ollama
PROACTIVE_ENDPOINT=http://localhost:11434/v1
PROACTIVE_MODEL=llama3.1
:::info icon=info
All OpenAI-compatible base URLs and endpoints must end with /v1. For Live Vision Co-Pilot, set FAST_BRAIN_MODEL to a vision-capable model — JARVIS locks Live Vision directly to your configured FAST_BRAIN_MODEL without overriding it.
:::

Supported providers {#env-providers}
Provider	Base URL	Notes
Groq	https://api.groq.com/openai/v1	Fast inference, free tier available
OpenRouter	https://openrouter.ai/api/v1	Multiple models under one key
Regolo	https://api.regolo.ai/v1	OpenAI-compatible endpoint
Gemini	https://generativelanguage.googleapis.com/v1beta/openai	Use OpenAI-compatible route
Ollama	http://localhost:11434/v1	Fully local
LM Studio	http://localhost:1234/v1	Fully local with GUI
vLLM	http://localhost:8000/v1	Self-hosted