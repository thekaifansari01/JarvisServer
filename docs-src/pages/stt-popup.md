---
title: "STT Popup"
description: "JARVIS STT Popup: click-through voice input surface with 3-state animated waveform, 7-word truncation, Devanagari auto-detection with Nirmala UI font swap, and UDP datagram channel."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# STT Popup {#stt-popup}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Live</span>
            <span class="ui-hero-badge">{{icon:wifi}}UDP Socket</span>
            <span class="ui-hero-badge">{{icon:touch_app}}Click-Through</span>
            <span class="ui-hero-badge">{{icon:translate}}Hinglish Ready</span>
          </div>
          <div class="ui-hero-title">The STT Popup</div>
          <p>The STT Popup is JARVIS's live voice input surface — a small floating pill at the bottom of your screen that shows exactly what the speech-to-text engine is hearing, in real time, with a state-aware animated waveform. It's the only JARVIS UI component that is completely transparent to clicks — you can keep typing in your IDE while the waveform dances at the bottom of your screen.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:mic}}</div><h4>Live Transcription</h4><p>Words appear as you speak — last 7 words visible.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:graphic_eq}}</div><h4>3-State Waveform</h4><p>5 animated bars switch between listening, understanding, transcribed.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:touch_app}}</div><h4>Click-Through</h4><p>Zero input capture — you can't accidentally click it.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:translate}}</div><h4>Hinglish Ready</h4><p>Auto-detects Devanagari and swaps to Nirmala UI font.</p></div>
        </div>

:::info icon=info
**Never takes focus.** Uses `Qt.WindowTransparentForInput` — mouse clicks pass straight through to whatever is underneath. You can keep typing in your IDE while transcribing.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hero.png" alt="STT Popup in listening state at bottom center of screen with blue waveform" loading="lazy"><figcaption><span class="badge">Live</span>STT Popup — voice input surface</figcaption></figure>

## The 4 States {#stt-popup-states}

The popup transitions through four states as speech is captured and processed:

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-listening.png" alt="Listening state with blue waveform bars and placeholder text" loading="lazy"><figcaption><span class="badge" style="background: rgba(10,132,255,0.15); border-color: rgba(10,132,255,0.4); color: #0A84FF;">Listening</span>Blue bars, "Listening..."</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-understanding.png" alt="Understanding state with purple sine-wave bars" loading="lazy"><figcaption><span class="badge" style="background: rgba(191,90,242,0.15); border-color: rgba(191,90,242,0.4); color: #BF5AF2;">Understanding</span>Purple sine-wave pattern</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-transcribed.png" alt="Transcribed state with green checkmark" loading="lazy"><figcaption><span class="badge" style="background: rgba(48,209,88,0.15); border-color: rgba(48,209,88,0.4); color: #30D158;">Transcribed</span>Green checkmark, final text</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-hindi.png" alt="Hindi transcription with Devanagari text" loading="lazy"><figcaption><span class="badge">Hindi</span>Devanagari rendering</figcaption></figure>
        </div>

| State | Waveform | Text Style | Accent Color | Hold |
| --- | --- | --- | --- | --- |
| `listening` | Random bars (4.5–20px) | 96% white, Medium | `#0A84FF` blue | Until stop |
| `understanding` | Sine-wave (5–21px) | 96% white, Medium | `#BF5AF2` purple | Until stop |
| `transcribed` | Static green check | 100% white, Medium | `#30D158` green | 2.2 seconds |
| `idle` | Hidden | — | `#6E6E78` grey | Fade out |

:::success icon=check_circle
**Peripheral awareness.** The state color is the biggest UX win — during fast command speaking, you can tell from peripheral vision whether JARVIS is still listening (blue), processing (purple), or has locked in the transcription (green). No reading required.
:::

## Anatomy of the Popup {#stt-popup-anatomy}

<div class="shot-annotated">
          <img src="/screenshots/ui/stt-popup-anatomy.png" alt="STT Popup anatomy with numbered pins" loading="lazy">
          <span class="pin" style="top: 50%; left: 12%;">1</span>
          <span class="pin" style="top: 50%; left: 55%;">2</span>
          <span class="pin" style="top: 15%; left: 80%;">3</span>
          <span class="pin" style="top: 85%; left: 50%;">4</span>
        </div>

<ul class="anatomy-legend">
          <li><span class="num">1</span>Waveform</li>
          <li><span class="num">2</span>Text Label</li>
          <li><span class="num">3</span>Island Frame</li>
          <li><span class="num">4</span>Auto-Width Container</li>
        </ul>

## The Waveform Indicator {#stt-popup-waveform}

Five vertical bars that animate independently per state, with distinct visual identity:

<figure class="screenshot-frame"><img src="/screenshots/ui/stt-popup-waveform.png" alt="Waveform close-up showing all four state variants side by side" loading="lazy"><figcaption><span class="badge">Waveform</span>All 4 state variants side-by-side</figcaption></figure>

| State | Update Pattern | Visual Effect |
| --- | --- | --- |
| `listening` | Each bar independent random `[4.5, 20]` px | Chaotic, alive, mic is hearing something |
| `understanding` | Sine wave: `5 + abs(sin(phase*2.5 + i*0.8)) * 16` | Rhythmic, processing pipeline working |
| `transcribed` | Bars hidden, replaced by static checkmark | Done, final |
| `idle` | Bars collapse to 5px | Flatline, at rest |

:::info icon=info
**60fps smoothness.** Bars interpolate at 22% per 16ms tick — no snapping. Bar colors have a glow shadow that scales with height. Each bar has a vertical gradient for depth.
:::

## Text Display & Font Logic {#stt-popup-text}

### 7-word truncation

- Full transcript stored internally (`last_text`)
- **Only last 7 words shown** — with `"..."` prefix if truncated
- Example: `"... the database schema needs a new index"` (12 words spoken, 7 shown)
- Prevents popup width from ballooning during long commands

### Hindi detection

- Scans every char for **Devanagari range** (`\u0900`–`\u097F`)
- If ANY Devanagari char detected → switches font from English to **Nirmala UI**
- Font size bumps **+1pt** for Hindi (13pt vs 12pt) for legibility
- **Auto-capitalization skipped for Hindi** — Devanagari has no case

:::success icon=translate
**Hinglish-safe.** You can speak Hinglish ("Calendar mein meeting add karo") and the text renders correctly — English words in Segoe UI, Hindi words in Nirmala UI, seamlessly interleaved by Qt's font substitution.
:::

## Positioning & Auto-Hide {#stt-popup-position}

- **Horizontally centered** on primary screen
- **Vertically 52px above taskbar**
- **Moves up 22px** on show, **down 18px** on hide
- **Width re-measures** on every text update
- **Cannot hide during `transcribed`** (2.2s lock)
- **Animation:** 200ms fade out + 260ms slide down + hide

:::success icon=check_circle
**2.2s transcribed lock.** Gives you time to read the final transcript before it vanishes. If the transcript is wrong and you want to retry — the green check holds long enough to notice the error.
:::

## Architecture — UDP Datagram Channel {#stt-popup-arch}

The STT Popup uses **UDP datagrams** for communication — the only JARVIS UI that uses UDP:

<div class="arch-flow">
          <div class="arch-flow-row">
            <span class="arch-flow-label">Speech</span>
            <span class="arch-flow-node accent">STT Engine</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node">UDP:5556</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node green">STT Popup</span>
          </div>
        </div>

```text title="description"
{
  "status": "listening",
  "text": "the full transcribed sentence so far"
}
```

Valid `status` values: `listening`, `understanding`, `transcribed`, `idle`, `exit`.

### Why UDP?

- **Fire-and-forget** — if popup isn't running, no error thrown
- **No handshake** — 0ms overhead per message
- **Idempotent updates** — each datagram is a full state snapshot
- **Low latency** — critical for live transcription

:::warning icon=warning
**Firewall consideration.** UDP 5556 is a different protocol from AgentPanel's ZMQ 5556 TCP — no conflict. But on some Windows firewalls, **UDP 5556 must be explicitly allowed** for the same app. Symptom if blocked: popup shows "Listening..." forever.
:::

## Performance & Premium Details {#stt-popup-perf}

| Technique | Impact |
| --- | --- |
| UDP socket (no parsing thread) | Single-threaded, zero overhead |
| `WindowTransparentForInput` | Zero focus steal, zero click capture |
| Custom waveform widget | Zero QML overhead, pure Qt paint |
| Auto-width (240–760px) | Never truncates text, never blocks screen |
| Hindi font swap | Cached font IDs, no per-paint lookup |
| Gradient border (animated) | 36ms tick, single repaint region |

## Troubleshooting {#stt-popup-trouble}

<details class="faq"><summary>Popup shows "Listening..." forever{{icon:add}}</summary><div class="faq-body">UDP 5556 is blocked by firewall, or the speech engine isn't sending datagrams. Check <code>netstat -an | findstr 5556</code> for a UDP listener. Whitelist the app in Windows Firewall.</div></details>

<details class="faq"><summary>Hindi text shows as boxes{{icon:add}}</summary><div class="faq-body"><code>Data/fonts/devangri.ttf</code> is missing. The fallback "Nirmala UI" must be installed on Windows 10+. Install the bundled font or the system font.</div></details>

<details class="faq"><summary>Text is cut off mid-word{{icon:add}}</summary><div class="faq-body">Check window scaling (125%, 150%) isn't pushing width calculation off. The 240px min width should always be respected — report as an issue if not.</div></details>

<details class="faq"><summary>Waveform bars are frozen{{icon:add}}</summary><div class="faq-body">The <code>anim_timer</code> thread is starved. Check CPU usage — the popup needs ~16ms per tick. Close other heavy processes or restart JARVIS.</div></details>

<details class="faq"><summary>Popup doesn't auto-hide after transcription{{icon:add}}</summary><div class="faq-body"><code>transcribed_timer</code> never fired. Check that the Qt event loop isn't blocked by another long task. Restart JARVIS to reset the timer.</div></details>
