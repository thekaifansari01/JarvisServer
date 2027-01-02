---
title: "STT Popup"
description: "JARVIS OS Agent v3.0 STT Popup: click-through, capture-excluded 60fps Liquid Obsidian overlay with 5-band FFT optical wave needles, dual-tone Hinglish transcript, 2-line smooth scroll fade, follow-up countdown dock, Fast Chain queue badge, and UDP datagram transport."
updated: "2027-01-02"
published: "2026-11-01"
proficiency: "Intermediate"
---
# STT Popup {#stt-popup}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Live · v3.0</span>
    <span class="ui-hero-badge">{{icon:wifi}}UDP :5556</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
    <span class="ui-hero-badge">{{icon:translate}}Hinglish Ready</span>
  </div>
  <div class="ui-hero-title">The STT Popup</div>
  <p>The STT Popup is JARVIS's floating voice input surface — rebuilt in v3.0 as a <strong>60fps Liquid Obsidian pill</strong> with 5-band FFT spring-physics optical needles, dual-tone live transcript, 2-line smooth scrolling with top fade mask, a teal <strong>follow-up countdown dock</strong>, and a <strong>Fast Chain queue badge</strong>. It stays completely click-through and excluded from screen captures so you never lose window focus while speaking.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:graphic_eq}}</div><h4>5-Band FFT Optical Wave</h4><p>Five spring-animated needles react in real time to 95–4500Hz microphone spectrum bands streamed over UDP.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:mic}}</div><h4>Dual-Tone Transcript</h4><p>Distinguishes locked words (crisp white) from streaming interim speech (soft slate) as Deepgram Nova-3 transcribes live.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Follow-Up Dock &amp; Queue</h4><p>Displays a shrinking 6.5s hands-free follow-up countdown bar plus the active Fast Chain queue depth (<code>+N queued</code>).</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:touch_app}}</div><h4>Click-Through &amp; Capture Safe</h4><p>Combines <code>Qt.WindowTransparentForInput</code>, <code>WS_EX_NOACTIVATE</code>, and <code>WDA_EXCLUDEFROMCAPTURE</code> with toggleable SFX.</p></div>
</div>

:::info icon=info
**Three ways to summon.** Triggered by on-device wake word (warm Azure `.table` model or Vosk fallback), **`Ctrl+Shift+Space`** manual voice hotkey, or the automatic **6.5-second hands-free follow-up dock** after FastBrain replies. See [Voice Setup](/documentation/voice) for full microphone and Deepgram configuration.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hero.png" alt="STT Popup in listening state with 5-band cyan optical wave, dual-tone transcript, and queue badge" loading="lazy"><figcaption><span class="badge">Live</span>STT Popup — 5-band optical wave, dual-tone transcript, and queue badge</figcaption></figure>

## The Lifecycle States {#stt-popup-states}

`SttPopup.py` interpolates smoothly across six tri-color states (`_STATE_TRI`), morphing from a `54px` orb into a `196–576px` pill with damped spring physics:

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-listening.png" alt="Listening state with cyan 5-band optical wave and Listening placeholder" loading="lazy"><figcaption><span class="badge" style="background: rgba(0,224,255,0.15); border-color: rgba(0,224,255,0.4); color: #00E0FF;">Listening</span>Cyan wave, live capture</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-understanding.png" alt="Understanding state with purple rhythmic optical wave" loading="lazy"><figcaption><span class="badge" style="background: rgba(168,85,247,0.15); border-color: rgba(168,85,247,0.4); color: #A855F7;">Understanding</span>Purple finalizing wave</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-transcribed.png" alt="Transcribed state with animated green checkmark and locked text" loading="lazy"><figcaption><span class="badge" style="background: rgba(48,209,88,0.15); border-color: rgba(48,209,88,0.4); color: #30D158;">Transcribed</span>Green checkmark, locked text</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hindi.png" alt="Hindi transcription displaying crisp Devanagari text" loading="lazy"><figcaption><span class="badge">Hindi</span>Devanagari / Hinglish rendering</figcaption></figure>
</div>

| State | Visual Indicator | Text Style | Primary Accent | Hold / Behavior |
| --- | --- | --- | --- | --- |
| `connecting` | Gentle cyan-indigo wave + top beam | `"Listening..."` | `#38BDF8` sky | While opening Deepgram stream |
| `listening` | Live 5-band FFT spring needles + top beam | Dual-tone (`final` white + `interim` slate) | `#00E0FF` cyan | While capturing speech |
| `follow_up` | Soft breathing needles (boosts on voice) + bottom TTL bar | `"Listening for follow-up..."` | `#14B8A6` teal | Default `6.5s` countdown (`ttl_ms`) |
| `understanding` | Rhythmic traveling wave + top beam | Finalizing preview text | `#A855F7` purple | Until Deepgram `Finalize` returns |
| `transcribed` | Animated green check + ripple ring + glass light sweep | Semi-bold locked command | `#30D158` green | Brief lock (`0.62s`), then auto-hide |
| `idle` | Collapses to `54px` orb and slides down `+12px` | — | `#00E0FF` cyan | Smooth fade out |

## Anatomy of the Popup {#stt-popup-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/stt-popup-anatomy.png" alt="STT Popup anatomy with numbered pins across wave, dual-tone transcript, frame, and follow-up dock" loading="lazy">
  <span class="pin" style="top: 50%; left: 10%;">1</span>
  <span class="pin" style="top: 50%; left: 46%;">2</span>
  <span class="pin" style="top: 16%; left: 74%;">3</span>
  <span class="pin" style="top: 50%; left: 86%;">4</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>5-Band Optical Wave Indicator</li>
  <li><span class="num">2</span>Dual-Tone Transcript Area</li>
  <li><span class="num">3</span>Liquid Obsidian Island Shell</li>
  <li><span class="num">4</span>Follow-Up Countdown Bar &amp; Queue Badge</li>
</ul>

## The Optical Wave &amp; Follow-Up Dock {#stt-popup-waveform}

In v3.0, `core/ui/SttPopup/SttPopup.py` pairs a **5-needle spring-physics optical wave** (`3px` wide, `6.6px` pitch, `4.5–26px` height) with a live spectrum analyzer in `core/voice/stt.py`:

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-waveform.png" alt="Close-up comparison of Listening, Follow-Up, Understanding, and Transcribed indicator states" loading="lazy"><figcaption><span class="badge">Waveform</span>Listening · Follow-Up · Understanding · Transcribed</figcaption></figure>

- **Real-time 5-band FFT (`stt.py`):** Each 32ms audio chunk (`512` samples @ `16kHz`) is Hann-windowed and split into five frequency bands (`95–320Hz`, `320–760Hz`, `760–1500Hz`, `1500–2600Hz`, `2600–4500Hz`) with adaptive noise-floor tracking, feeding crisp asymmetric spring motion (`360` attack / `160` release).
- **Hands-free follow-up dock:** After a FastBrain voice reply finishes (guarded by `STT_POST_TTS_GUARD_S` to avoid TTS echo), JARVIS opens a **6.5-second teal follow-up dock** with a shrinking bottom countdown bar. Speaking immediately starts a new capture with Silero VAD pre-roll; saying dismiss phrases like *"bas"*, *"rehne do"*, *"nothing"*, or *"done"* closes the dock silently.
- **Fast Chain queue badge:** Additional quick commands spoken while FastBrain is busy queue up cleanly and display a `+N queued` capsule badge on the right edge of the pill.
- **Synthesized micro-SFX:** Subtle wake (`wake`) and follow-up (`followup`) tones play from `core/ui/sound_fx.py` (disable globally with `JARVIS_UI_SFX=false` in `.env`).

## Text Display &amp; Hinglish Logic {#stt-popup-text}

- **Dual-tone live streaming:** Locked `final` transcript segments render in bright `#F6F9FF`, while live `interim` words render in muted `#CBD5E1` so you can watch Deepgram Nova-3 lock words in real time.
- **Adaptive 1-to-2 line spring growth &amp; top fade:** Starts as a `52px`-tall single-line pill (`196–576px` wide) and expands cleanly to `78px` (`22px` corner radius) when speech wraps onto a second line. Longer dictations scroll smoothly upward using an offscreen `QImage` alpha-gradient fade mask at the top edge rather than hard clipping.
- **Hinglish &amp; Indic script safety:** When `STT_NORMALIZE_DEVANAGARI=true`, `HinglishNormalizer` in `core/voice/stt_engines.py` transliterates Devanagari, Gurmukhi, Gujarati, and Urdu STT output into clean Roman Hinglish with tech-term mapping and contextual `word`/`world` repair. When Devanagari characters are displayed, `SttPopup.py` automatically switches to `11pt` `Data/fonts/devangri.ttf` (falling back to **Nirmala UI** / **Mangal**).

## Positioning &amp; Auto-Hide {#stt-popup-position}

- Centered horizontally `12px` above the taskbar inside a `640 × 148` transparent overlay canvas (`BOTTOM_ANCHOR = 126px`) so upward 2-line expansion stays anchored cleanly to the bottom edge
- Completely click-through (`Qt.WindowTransparentForInput` + `WS_EX_TRANSPARENT | WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW`) and hidden from screenshots via `WDA_EXCLUDEFROMCAPTURE`
- Locks for `0.62s` (`620ms`) during `transcribed` with an animated checkmark and glass sheen sweep before collapsing back to `idle`
- Automatically hides whenever [Input Popup](/documentation/input-popup) (`Ctrl+Shift+J` or `ask_user`) opens or while TTS is speaking, and recovers cleanly after Windows sleep/resume or microphone hot-swap

## Architecture — UDP Datagram Channel {#stt-popup-arch}

The STT Popup runs as an isolated subprocess (`Data/logs/stt_popup.log`) listening on `127.0.0.1:5556` over fire-and-forget UDP (`core/voice/stt_status.py`) so UI redraws never stall speech capture. See [UI Comparison](/documentation/ui-comparison) for how it coordinates with other overlays:

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Speech</span>
    <span class="arch-flow-node accent">Nova-3 STT + Silero VAD</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">UDP :5556</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">STT Popup</span>
  </div>
</div>

```json title="STT UDP status payload"
{
  "event": "status",
  "status": "listening",
  "text": "Open VS Code and check",
  "interim": "the latest git diff",
  "ttl_ms": 6500,
  "queued": 1
}

{
  "event": "audio",
  "energy": 0.64,
  "bands": [0.42, 0.71, 0.88, 0.65, 0.39]
}

Valid status values are connecting, listening, follow_up, understanding, transcribed, idle, and exit. Incoming audio datagrams are coalesced per read cycle so the popup stays locked to 60fps without backlog.
:::warning icon=warning
Firewall note. UDP 5556 is independent of Agent Panel's TCP ZMQ 5556, so there is no port conflict. If the popup stays stuck on "Listening...", ensure Windows Defender Firewall allows local loopback UDP traffic for python.exe.
:::
Performance & Premium Details {#stt-popup-perf}
| Technique | What it does | Impact |
|---|---|---|
| Fire-and-forget UDP + audio coalescing | Drains all pending audio datagrams per tick and keeps only the latest spectrum frame | Zero handshake overhead, never stalls STT capture |
| Click-through + capture exclusion | WS_EX_TRANSPARENT, WS_EX_NOACTIVATE, and WDA_EXCLUDEFROMCAPTURE | Zero focus steal and invisible to GUI vision captures |
| 60fps spring pill & needle physics | Damped springs for width (54–576px), height (52–78px), and 5 FFT needles | Fluid unfurl and organic voice reactivity |
| Offscreen DPR fade buffer | Reuses one QImage with CompositionMode_DestinationIn for smooth 2-line scroll fades | Clean scrolling without per-frame allocations |
| Zero idle CPU | Stops the 16ms PreciseTimer completely when collapsed to idle | Zero background CPU while waiting for wake word |
| Isolated subprocess logging | Writes to Data/logs/stt_popup.log (jarvis logs --source stt) | Clean troubleshooting via CLI Commands |
Troubleshooting {#stt-popup-trouble}
<details class="faq"><summary>STT Popup doesn't launch at startup{{icon:add}}</summary><div class="faq-body">Run <code>jarvis doctor</code> to verify microphone detection and voice model status. If no default input device is found or you launched with <code>jarvis no_wake</code>, JARVIS skips the STT Popup intentionally.</div></details>
<details class="faq"><summary>Popup shows "Listening..." forever{{icon:add}}</summary><div class="faq-body">Inspect <code>jarvis logs --source stt</code> and verify UDP <code>5556</code> is allowed by Windows Defender Firewall (<code>netstat -ano -p udp | findstr 5556</code>). Also confirm <code>DEEPGRAM_API_KEY</code> is valid in <code>.env</code>.</div></details>
<details class="faq"><summary>Hindi characters render as boxes{{icon:add}}</summary><div class="faq-body">Confirm <code>Data/fonts/devangri.ttf</code> exists or Windows' Nirmala UI font is installed. If you prefer Roman Hinglish output instead of Devanagari, verify <code>STT_NORMALIZE_DEVANAGARI=true</code> in <code>.env</code>.</div></details>
<details class="faq"><summary>I want silent operation with no wake/follow-up sounds{{icon:add}}</summary><div class="faq-body">Set <code>JARVIS_UI_SFX=false</code> in <code>.env</code> and restart JARVIS.</div></details>