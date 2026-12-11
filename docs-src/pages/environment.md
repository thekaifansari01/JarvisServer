---
title: "Environment Configuration"
description: "Complete reference for JARVIS .env configuration: required variables, optional variables, local LLM usage, and supported OpenAI-compatible providers including Groq, OpenRouter, Gemini, Ollama, LM Studio, and vLLM."
updated: "2026-12-11"
published: "2026-11-01"
proficiency: "Beginner"
---
# Environment Configuration {#environment}

All API keys and configuration live in a single `.env` file at the repo root. Copy `.env.example` to `.env` and fill in the values you need.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Text editor</strong> (VS Code recommended)</li>
              <li><strong>API key</strong> from at least one provider (Groq, OpenRouter, Gemini, or Ollama)</li>
              <li><strong>Optional:</strong> Deepgram + Tavily keys for voice + search</li>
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
      <button type="button" class="widget-chip" data-env-provider="ollama">Ollama (100% Local)</button>
      <button type="button" class="widget-chip" data-env-provider="lmstudio">LM Studio (Local)</button>
    </div>
  </div>
  <div class="widget-row">
    <span class="widget-label">Optional Modules</span>
    <div class="widget-toggles">
      <label class="widget-check"><input type="checkbox" data-env-mod="voice" checked /><span>Deepgram STT + Sarvam TTS</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="tavily" checked /><span>Tavily Web Search</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="proactive" checked /><span>Proactive Scout</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="telegram" /><span>Telegram Personal + Bot</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="image" /><span>Image Generation</span></label>
      <label class="widget-check"><input type="checkbox" data-env-mod="azure" /><span>Azure Wake Word</span></label>
    </div>
  </div>
  <div class="widget-output">
    <div class="widget-output-bar"><span>.env · live preview</span><span class="widget-meta" data-env-meta>Cloud · 4 modules</span></div>
    <pre><code data-env-code></code></pre>
  </div>
</div>

## Required variables {#env-required}

| Variable | Purpose |
| --- | --- |
| `PRIMARY_API_KEY` | Primary LLM provider key (any OpenAI-compatible endpoint) |
| `PRIMARY_BASE_URL` | Endpoint, e.g. `https://api.groq.com/openai/v1` |
| `PRIMARY_MODEL` | Model name, e.g. `llama-3.3-70b-versatile` |
| `FALLBACK_API_KEY` | Fallback provider key (used if primary fails) |
| `FAST_BRAIN_API_KEY` | FastBrain key (can be the same provider) |
| `ROUTER_API_KEY` | Semantic router key |
| `LTM_EXTRACTION_API_KEY` | Long-term memory extraction |
| `TAVILY_API_KEY` | Real-time web search |
| `DEEPGRAM_API_KEY` | Speech-to-text |

## Optional variables {#env-optional}

The following are only needed for the integrations you actually use:

- **Proactive Engine:** `PROACTIVE_API_KEY`, `PROACTIVE_MODEL`, `PROACTIVE_ENDPOINT` (lightweight Scout model for spam filtering, reminder announcements, and privacy-first teasers)
- **Voice:** `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `AZURE_KEYWORD_MODEL_PATH`
- **Telegram:** `TELEGRAM_API_ID`, `TELEGRAM_API_HASH`, `TELEGRAM_BOT_USERNAME`
- **Image generation:** `IMAGE_GEN_API_KEY`, `IMAGE_GEN_ENDPOINT`, `IMAGE_GEN_MODEL`, `AI_HORDE_IMAGE_MODEL` (AI Horde fallback and image editing)
- **Deep Research:** `GEMINI_API_KEY` (optional AI report filename generation; falls back to slug naming if absent), `DEEP_RESEARCH_TIMEOUT` (default `240` seconds)
- **Mobile Bridge:** `JARVIS_MOBILE_PORT` (default `8090`; UDP discovery automatically uses `port + 1`)
- **TTS:** `TTS_API_KEY` (falls back to Edge TTS if absent)

## Using local LLMs {#env-local-llm}

For 100% local execution, point both providers at your local OpenAI-compatible server:

```text title="description"
PRIMARY_API_KEY=ollama
PRIMARY_BASE_URL=http://localhost:11434/v1
PRIMARY_MODEL=llama3.1

FALLBACK_API_KEY=ollama
FALLBACK_BASE_URL=http://localhost:11434/v1
FALLBACK_MODEL=llama3.1
```

:::info icon=info
Both `PRIMARY_BASE_URL` and `FALLBACK_BASE_URL` **must end with `/v1`**. This is the standard OpenAI-compatible route.
:::

## Supported providers {#env-providers}

| Provider | Base URL | Notes |
| --- | --- | --- |
| Groq | `https://api.groq.com/openai/v1` | Free tier, very fast |
| OpenRouter | `https://openrouter.ai/api/v1` | Many models, one key |
| Regolo | `https://api.regolo.ai/v1` | European hosting |
| Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | Use OpenAI-compat route |
| Ollama | `http://localhost:11434/v1` | Fully local |
| LM Studio | `http://localhost:1234/v1` | Fully local, GUI |
| vLLM | `http://localhost:8000/v1` | Self-hosted, GPU |
