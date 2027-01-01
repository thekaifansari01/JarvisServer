---
title: "Voice Setup"
description: "Complete v3.0 voice pipeline guide: offline Azure Custom Keyword and Vosk wake word, Silero v5 ONNX VAD, Deepgram Nova-3 streaming Hinglish STT with HinglishNormalizer, Deepgram Flux 48kHz streaming TTS with barge-in and Edge-TTS fallback, and Ctrl+Shift+Space instant voice."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Voice Setup {#voice}

JARVIS v3.0 upgrades the entire voice stack with **Silero ONNX hysteresis VAD**, **Deepgram Nova-3 streaming STT** tuned for multilingual Hinglish, and **Deepgram Flux 48kHz streaming TTS** with barge-in, context-aware pacing, and automatic **Edge-TTS** fallback. Wake-word detection stays completely on-device.

<div class="prereq-box">
  {{icon:checklist}}
  <div class="prereq-body">
    <div class="prereq-label">Before you start</div>
    <ul class="prereq-list">
      <li><strong>Working microphone and speaker</strong> (verify with <code>jarvis doctor</code>)</li>
      <li><strong>One <code>DEEPGRAM_API_KEY</code></strong> — powers both Nova-3 STT and Flux TTS</li>
      <li><strong>Optional:</strong> Offline Azure Custom Keyword file at <code>Data/model/azure/jarvis.table</code></li>
      <li><strong>No extra TTS key required:</strong> Edge-TTS (<code>hi-IN-MadhurNeural</code>) activates automatically if Deepgram TTS is skipped or unavailable</li>
    </ul>
  </div>
</div>

## Wake word engines {#voice-wake}

Two on-device engines are auto-selected on boot, plus a global hotkey that bypasses wake word entirely:

| Engine / Trigger | When active | Notes |
| --- | --- | --- |
| **Azure Custom Keyword** | `Data/model/azure/jarvis.table` exists | Runs offline on-device with no API key required after training |
| **Vosk KWS** | Fallback when Azure table is absent | Auto-downloads `Data/model/vosk-model-small` on first run |
| **`Ctrl+Shift+Space`** | Anytime while JARVIS runs with a mic | Triggers instant manual voice listening without saying "Jarvis" |

## Building an Azure wake model {#voice-azure}

This is a one-time setup. Once the `.table` file is saved locally, wake-word detection runs offline without network calls or an Azure key inside `.env`:

1. **Create a Speech resource** in Azure Portal and open Speech Studio.
2. **Train a Custom Keyword** project targeting English (US) with your chosen wake phrase (e.g., *Jarvis*).
3. **Select a training tier** — Basic or Advanced (higher accuracy, longer training queue).
4. **Download and extract the `.table` file** into `Data/model/azure/jarvis.table`.
5. **Restart JARVIS** — `jarvis doctor` and startup logs will confirm `Wake=Azure (jarvis.table)`.

:::info icon=info
**No Azure account?** Vosk works automatically with zero configuration, and `Ctrl+Shift+Space` gives instant push-to-trigger voice capture anytime.
:::

## Speech-to-text {#voice-stt}

The v3.0 STT pipeline (`core/voice/stt_engines.py`) runs four coordinated stages:

- **Audio conditioning (`AudioFrontend`)** — applies a high-pass filter (`STT_HIGHPASS_HZ=75.0`) and computes frame RMS at `16000 Hz` (`512` samples per frame).
- **Neural VAD (`SileroVadOnnx` + `SileroVadController`)** — runs `Data/model/vad/silero_vad.onnx` on CPU via ONNX Runtime (supports v5 and v4; auto-downloads if absent, falls back to WebRTC VAD). Pairs a rolling `AmbientNoiseTracker` noise floor with hysteresis thresholds (`0.55` start, `0.28` end, `0.64` follow-up, `0.42` wake), `256ms` hangover, and adaptive silence timeouts (`0.58s` short, `0.80s` medium, `1.05s` long, accelerated to `0.36s` on Deepgram `speech_final`).
- **Deepgram Nova-3 Streaming (`DeepgramNova3Streamer`)** — connects over `wss://api.deepgram.com/v1/listen` using `nova-3`, `DEEPGRAM_LANGUAGE=multi`, `DEEPGRAM_LANGUAGE_HINTS=en,hi`, `300ms` endpointing, and dynamic keyterm boosting (core vocab plus active window title tokens when `DEEPGRAM_KEYTERMS_ENABLED=true`). Confidence (`STT_MIN_CONFIDENCE=0.50`) and minimum voiced duration (`STT_MIN_VOICED_S=0.14`) gates filter out ambient hallucinations.
- **Indic & Hinglish Normalization (`HinglishNormalizer`)** — transliterates Devanagari, Gurmukhi, Gujarati, and Urdu scripts to clean Roman Hinglish (controlled by `STT_NORMALIZE_DEVANAGARI=true`), repairs common technical/phonetic variants, disambiguates `word` vs `world` from surrounding context, and respects your configured `USER_NAME`.

## Text-to-speech {#voice-tts}

TTS (`core/voice/tts_engines.py`) defaults to **Deepgram Flux streaming** over `wss://api.deepgram.com/v2/speak` using the same `DEEPGRAM_API_KEY`:

- **48kHz native PCM playback (`PcmStreamPlayer`)** — plays Int16 mono audio via PyAudio at `DEEPGRAM_TTS_SAMPLE_RATE=48000` with a `130ms` prebuffer, `40ms` lead-in silence, and idle stream release.
- **Warm WebSocket & keepalive** — prewarms the Flux session when `DEEPGRAM_TTS_PREWARM_ENABLED=true` and maintains keepalive pings (`25.0s` default) to reduce first-audio delay.
- **Barge-in & interruption** — calling `interrupt_active_turn()` tracks exact `playback_offset_ms` played so spoken output cuts cleanly when you say `"stop"` or trigger a new turn.
- **Locked prosody & context pacing (`ContextPacingController`)** — locks speed by default (`DEEPGRAM_TTS_DYNAMIC_SPEED_ENABLED=false`) using `DEEPGRAM_TTS_SPEED` (`0.70`–`1.30`, `0.05` increments), `DEEPGRAM_TTS_EXPRESSIVITY` (`-2` to `2`), and volume normalization. Turn `DEEPGRAM_TTS_DYNAMIC_SPEED_ENABLED=true` to modulate speed from mood and response length.
- **Automatic Edge-TTS fallback** — if `DEEPGRAM_API_KEY` is missing or Flux hits quota/transient errors, JARVIS seamlessly falls back to Edge-TTS (`EDGE_TTS_VOICE=hi-IN-MadhurNeural`).

### Follow-up window & Fast Chain {#voice-followup}

After FastBrain finishes speaking a voice reply, JARVIS waits for `STT_POST_TTS_GUARD_S` (`0.26s` default) and automatically reopens a **6.5-second follow-up listening window** without requiring the wake word.

If you speak another quick command while FastBrain is still running, it enters a FIFO **Fast Chain queue** (up to 8 commands) and merges the final response smoothly. If AgenticBrain is active, voice input routes straight into **live mid-execution feedback** instead. Say **`"stop"`** to silence speech and clear any queued chain, or say **`"exit jarvis"`** / **`"band ho jao jarvis"`** to shut down.

:::success icon=check_circle
**Quick voice check.** Run `jarvis doctor` anytime to verify your default microphone, default speaker, wake model (`Azure` or `Vosk`), VAD (`Silero ONNX` or `WebRTC`), and `Deepgram` key status in one table.
:::