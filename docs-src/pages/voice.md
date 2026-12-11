---
title: "Voice Setup"
description: "Complete voice setup for JARVIS: Azure Custom Keyword wake word with DSP conditioning and 5-gate acoustic verifier, Vosk KWS fallback, Deepgram Nova-2 STT with LTM vocabulary cache, and Sarvam TTS."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Voice Setup {#voice}

JARVIS ships with dual-engine wake word detection, premium STT, and low-latency TTS. Everything runs on-device by default — no cloud round-trip for wake word.

<div class="prereq-box">
          {{icon:checklist}}
          <div class="prereq-body">
            <div class="prereq-label">Before you start</div>
            <ul class="prereq-list">
              <li><strong>Working microphone</strong> connected</li>
              <li><strong>Deepgram API key</strong> for STT</li>
              <li><strong>Optional:</strong> Azure Speech account (for higher accuracy wake word)</li>
              <li><strong>Optional:</strong> TTS API key (Sarvam) — falls back to Edge TTS</li>
            </ul>
          </div>
        </div>

## Wake word engines {#voice-wake}

Two independent engines, auto-selected on boot:

| Engine | When active | Accuracy |
| --- | --- | --- |
| **Azure Custom Keyword** | If `Data/model/azure/jarvis.table` exists | 97%+ |
| **Vosk KWS** | Fallback if Azure unavailable | ~66% |

## Building an Azure wake model {#voice-azure}

This is a one-time 30-minute process. After training, no API key or network call is needed for wake word.

1. **Create a Foundry resource** Go to Azure Portal → Foundry → Speech. Copy your key and region.
2. **Train a Custom Keyword** Open Speech Studio → Custom Keyword → Create project (English US).
3. **Choose your model** Basic (~30 min queue) or Advanced (~48h for better accuracy).
4. **Download the .table file** Extract the `.table` from the zip and save as `Data/model/azure/jarvis.table`.
5. **Restart JARVIS** Azure engine activates automatically. Check startup logs for confirmation.

:::info icon=info
**No Azure subscription?** Vosk works out of the box. It auto-downloads a small model on first run — no config required.
:::

## Speech-to-text {#voice-stt}

STT uses Deepgram Nova-2 with a self-healing LTM vocabulary cache. Entity names from your memory graph are auto-synced into Deepgram's vocabulary, so it correctly recognizes names, projects, and jargon over time.

:::success icon=check_circle
**Zero training needed.** Add someone to your memory and Deepgram starts recognizing their name within a session.
:::

## Text-to-speech {#voice-tts}

Default TTS uses Sarvam for English + Hinglish (low-latency). Falls back to Edge TTS if the API key is missing. First audio typically lands in 0.8–2 seconds.
