---
title: "STT Popup"
description: "JARVIS OS Agent v3.0 STT Popup: click-through 60fps Liquid Obsidian optical wave overlay with dual-tone Hinglish transcript, follow-up dock, Fast Chain queue badge, synthesized SFX, and UDP datagram transport."
updated: "2027-01-01"
published: "2026-11-01"
proficiency: "Intermediate"
---
# STT Popup {#stt-popup}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Live · v3.0</span>
    <span class="ui-hero-badge">{{icon:wifi}}UDP Socket</span>
    <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
    <span class="ui-hero-badge">{{icon:translate}}Hinglish Ready</span>
  </div>
  <div class="ui-hero-title">The STT Popup</div>
  <p>The STT Popup is JARVIS's floating voice input surface — rebuilt in v3.0 with a <strong>60fps Liquid Obsidian optical wave</strong>, dual-tone live transcript, follow-up dock with <strong>Fast Chain queue badge</strong>, and synthesized wake/follow-up SFX. It remains completely click-through so you never lose focus in your editor or browser while speaking.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:graphic_eq}}</div><h4>60fps Optical Wave</h4><p>Audio-reactive Liquid Obsidian waveform driven by live microphone energy across listening, understanding, and done states.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:mic}}</div><h4>Dual-Tone Transcript</h4><p>Separates interim and locked speech visually as Deepgram Nova-3 streams words in real time.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Follow-Up Dock &amp; Queue</h4><p>Shows the 6.5s hands-free follow-up window plus live Fast Chain queue depth (<code>+1</code>..<code>+8</code>).</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:touch_app}}</div><h4>Click-Through &amp; SFX</h4><p>Uses <code>Qt.WindowTransparentForInput</code> for zero focus steal, paired with toggleable micro-SFX (<code>JARVIS_UI_SFX=true</code>).</p></div>
</div>

:::info icon=info
**Three ways to summon.** Triggered by on-device wake word (Azure `.table` or Vosk fallback), **`Ctrl+Shift+Space`** instant voice hotkey, or the automatic **6.5-second follow-up window** after FastBrain voice replies.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hero.png" alt="STT Popup in listening state at bottom center of screen with blue waveform" loading="lazy"><figcaption><span class="badge">Live</span>STT Popup — voice input surface</figcaption></figure>

## The 4 States {#stt-popup-states}

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-listening.png" alt="Listening state with blue waveform bars and placeholder text" loading="lazy"><figcaption><span class="badge" style="background: rgba(10,132,255,0.15); border-color: rgba(10,132,255,0.4); color: #0A84FF;">Listening</span>Blue wave, "Listening..."</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-understanding.png" alt="Understanding state with purple sine-wave bars" loading="lazy"><figcaption><span class="badge" style="background: rgba(191,90,242,0.15); border-color: rgba(191,90,242,0.4); color: #BF5AF2;">Understanding</span>Purple processing wave</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-transcribed.png" alt="Transcribed state with green checkmark" loading="lazy"><figcaption><span class="badge" style="background: rgba(48,209,88,0.15); border-color: rgba(48,209,88,0.4); color: #30D158;">Transcribed</span>Green checkmark, locked text</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hindi.png" alt="Hindi transcription with Devanagari text" loading="lazy"><figcaption><span class="badge">Hindi</span>Indic / Hinglish rendering</figcaption></figure>
</div>

| State | Visual Indicator | Text Style | Accent Color | Hold |
| --- | --- | --- | --- | --- |
| `listening` | Live audio-reactive optical wave | Dual-tone live transcript | `#0A84FF` blue | While capturing |
| `understanding` | Rhythmic processing wave | Finalizing transcript | `#BF5AF2` purple | Until finalized |
| `transcribed` | Static green checkmark | Confirmed final text | `#30D158` green | Brief lock (~2.2s) |
| `idle` | Hidden | — | `#6E6E78` grey | Fade out |

## Anatomy of the Popup {#stt-popup-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/stt-popup-anatomy.png" alt="STT Popup anatomy with numbered pins" loading="lazy">
  <span class="pin" style="top: 50%; left: 12%;">1</span>
  <span class="pin" style="top: 50%; left: 55%;">2</span>
  <span class="pin" style="top: 15%; left: 80%;">3</span>
  <span class="pin" style="top: 85%; left: 50%;">4</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Optical Wave Indicator</li>
  <li><span class="num">2</span>Dual-Tone Transcript Label</li>
  <li><span class="num">3</span>Liquid Obsidian Island Frame</li>
  <li><span class="num">4</span>Follow-Up Dock &amp; Queue Badge</li>
</ul>

## The Optical Wave &amp; Follow-Up Dock {#stt-popup-waveform}

In v3.0, `core/ui/SttPopup/SttPopup.py` replaces the simple random bar bounce with a **60fps Liquid Obsidian optical wave** driven by multi-band audio energy streamed over UDP, paired with a compact follow-up dock:

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-waveform.png" alt="Waveform close-up showing all four state variants side by side" loading="lazy"><figcaption><span class="badge">Waveform</span>State indicator variants side-by-side</figcaption></figure>

- **Live follow-up window:** After FastBrain completes a spoken reply, JARVIS waits `STT_POST_TTS_GUARD_S` (`0.26s`) and automatically reopens a **6.5-second follow-up dock** so you can speak your next request without repeating the wake word.
- **Fast Chain queue badge:** When you speak additional quick commands while FastBrain is busy, `CommandHandler.py` syncs the queued FIFO count (up to `8` steps) onto the popup badge.
- **Synthesized SFX:** Subtle wake and follow-up tones play from `core/ui/sound_fx.py` (disable globally with `JARVIS_UI_SFX=false` in `.env`).

## Text Display &amp; Hinglish Logic {#stt-popup-text}

- **Compact truncation:** Keeps only the trailing words visible with a leading `"..."` so long dictations never stretch across the screen.
- **Hinglish &amp; Indic script safety:** When `STT_NORMALIZE_DEVANAGARI=true`, `HinglishNormalizer` converts Devanagari, Gurmukhi, Gujarati, and Urdu STT output into clean Roman Hinglish. If any Devanagari characters appear, Qt falls back cleanly to **Nirmala UI** / bundled `Data/fonts/devangri.ttf`.

## Positioning &amp; Auto-Hide {#stt-popup-position}

- Centered horizontally near the bottom edge above the taskbar
- Click-through (`Qt.WindowTransparentForInput`) with smooth slide/fade transitions
- Holds briefly during `transcribed` so you can verify what was heard
- Automatically hides whenever `InputPopup` (`Ctrl+Shift+J` or `ask_user`) opens so voice and text surfaces never collide

## Architecture — UDP Datagram Channel {#stt-popup-arch}

The STT Popup runs as an isolated subprocess (`Data/logs/stt_popup.log`) receiving fire-and-forget UDP updates from the STT engine so popup hiccups never block speech capture:

<div class="arch-flow">
  <div class="arch-flow-row">
    <span class="arch-flow-label">Speech</span>
    <span class="arch-flow-node accent">Nova-3 STT + Silero VAD</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node">UDP:5556</span>
    <span class="arch-flow-arrow">→</span>
    <span class="arch-flow-node green">STT Popup</span>
  </div>
</div>

```json title="STT UDP state payload"
{
  "status": "listening",
  "text": "the full transcribed sentence so far"
}
```

Valid `status` values include `listening`, `understanding`, `transcribed`, `idle`, and `exit`.

:::warning icon=warning
**Firewall note.** UDP `5556` is separate from AgentPanel's TCP ZMQ `5556`, so there is no port conflict. If the popup stays stuck on *"Listening..."*, ensure Windows Firewall allows local UDP traffic for `python.exe`.
:::

## Performance &amp; Premium Details {#stt-popup-perf}

| Technique | Impact |
| --- | --- |
| UDP fire-and-forget transport | Zero handshake overhead, never stalls STT capture |
| `WindowTransparentForInput` | Zero focus steal and click-through everywhere |
| 60fps Liquid Obsidian optical wave | Smooth multi-band rendering with minimal CPU |
| Isolated subprocess logging | `Data/logs/stt_popup.log` (`jarvis logs --source stt`) |
| Auto-skipped without mic | `BackgroundServices.py` skips launch in no-mic / `no_wake` mode |

## Troubleshooting {#stt-popup-trouble}

<details class="faq"><summary>STT Popup doesn't launch at startup{{icon:add}}</summary><div class="faq-body">Run <code>jarvis doctor</code> to verify microphone detection and voice model status. If no default input device is found or you launched with <code>jarvis no_wake</code>, JARVIS skips the STT Popup intentionally.</div></details>

<details class="faq"><summary>Popup shows "Listening..." forever{{icon:add}}</summary><div class="faq-body">Inspect <code>jarvis logs --source stt</code> and verify UDP <code>5556</code> is allowed by Windows Firewall (<code>netstat -an | findstr 5556</code>).</div></details>

<details class="faq"><summary>Hindi characters render as boxes{{icon:add}}</summary><div class="faq-body">Confirm <code>Data/fonts/devangri.ttf</code> is present or Windows' Nirmala UI font is installed.</div></details>

<details class="faq"><summary>I want silent operation with no wake/follow-up sounds{{icon:add}}</summary><div class="faq-body">Set <code>JARVIS_UI_SFX=false</code> in <code>.env</code> and restart JARVIS.</div></details>