---
title: "Typing Popup"
description: "JARVIS OS Agent v3.0 Typing Popup: dual-mode resident AgenticBrain response surface inside AgentPanel over TYPING_UPDATE ZMQ with 60fps spring sizing, Pygments code cards, async link/media previews, TTS word-sync pill highlighting, and standalone file-IPC fallback."
updated: "2027-01-02"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Typing Popup {#typing-popup}

<div class="ui-hero-banner">
  <div class="badge-row">
    <span class="ui-hero-badge live"><span class="dot"></span>Dual-Mode · v3.0</span>
    <span class="ui-hero-badge">{{icon:bolt}}TYPING_UPDATE ZMQ</span>
    <span class="ui-hero-badge">{{icon:visibility_off}}Capture Excluded</span>
    <span class="ui-hero-badge">{{icon:image}}Async Previews</span>
  </div>
  <div class="ui-hero-title">The Typing Popup</div>
  <p>The Typing Popup is JARVIS's rich Markdown response surface for <strong>AgenticBrain</strong> replies — streaming Pygments syntax-highlighted code cards, bordered tables, async image and link previews, mood pills, and TTS word-sync highlights inside the shared Liquid Obsidian <code>IslandContainer</code>. In v3.0, it runs as a <strong>resident embedded view</strong> inside <a href="/documentation/agent-panel">Agent Panel</a> with smooth geometry handoff, while keeping standalone file-IPC support intact. Quick <strong>FastBrain</strong> replies now render in the dual-mode <code>FastHudPill</code> instead.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Embedded or Standalone</h4><p>Hosted inside AgentPanel via <code>TYPING_UPDATE</code> ZMQ for flash-free handoff, or runnable standalone via <code>Popup.py</code> and <code>Data/typing_status.json</code>.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:stream}}</div><h4>Adaptive 60fps Spring Sizing</h4><p>Expands smoothly across <code>540px</code>, <code>600px</code>, and <code>720px</code> widths while auto-healing partial markdown fences and URLs mid-stream.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:image}}</div><h4>Async Media &amp; Link Cards</h4><p>YouTube thumbnails, Microlink/OpenGraph link cards, and local or remote image cards load off-thread with a full-panel lightbox modal.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Excluded</h4><p>Protected via Win32 <code>WDA_EXCLUDEFROMCAPTURE</code> and <code>WS_EX_NOACTIVATE</code> so GUI automation captures underlying windows cleanly.</p></div>
</div>

:::info icon=info
**AgenticBrain vs. FastBrain split.** In v3.0, **FastBrain** quick replies and statuses render inside `FastHudPill` (`FAST_UPDATE`), while **`TypingPopup`** (`TYPING_UPDATE`) is reserved for richer **AgenticBrain** answers. See [UI Comparison](/documentation/ui-comparison) for how each surface fits together.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-hero.png" alt="Typing Popup displaying a rich AgenticBrain response with syntax-highlighted code card and embedded media preview" loading="lazy"><figcaption><span class="badge">Live</span>Typing Popup — Pygments code card + rounded media card inside Liquid Obsidian shell</figcaption></figure>

## When It Appears {#typing-popup-when}

- **Embedded mode (default in v3.0):** receives live `TYPING_UPDATE` events over the [Agent Panel](/documentation/agent-panel) ZMQ bridge and inherits the active panel's geometry (`handoff_rect`) for a `170ms` flash-free morph handoff
- **Standalone file-IPC mode (`Popup.py`):** watches `Data/typing_status.json` via `QFileSystemWatcher` plus a periodic mtime check and opens whenever `{status: "typing" | "completed", text: "..."}` arrives
- **Adaptive centering:** horizontally centered `14px` from the top edge (`540px` short, `600px` medium, `720px` rich/long) — unless manually dragged
- **Non-activating &amp; off-thread:** uses `Qt.WindowDoesNotAcceptFocus` + `WS_EX_NOACTIVATE` and runs `markdown2` + Pygments parsing in a cancellable `ParserWorker` `QThread` (`22ms` debounce)

## The Response Lifecycle {#typing-popup-states}

The popup transitions across three active visual modes (`typing`, `speaking`, and `completed`) before fading out, driving tri-color gradients from `Theme.py`, a kinetic top-edge sweep beam, and an animated chromatic separator:

<div class="arch-flow">
  <div class="arch-flow-row"><span class="arch-flow-label">State 1</span><span class="arch-flow-node purple">TYPING</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Violet <code>#A878FF</code> beam, "Responding" capsule, 3-dot pulse, spring growth</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">State 2</span><span class="arch-flow-node accent">SPEAKING</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Cyan <code>#38DAFF</code> beam, "Speaking" capsule, Voice Sync footer, word highlight pill</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">State 3</span><span class="arch-flow-node green">COMPLETED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Cyan <code>#00E0FF</code> completion wave, "Ready" capsule, idle dismiss bar for short replies</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">State 4</span><span class="arch-flow-node">DISMISSED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;"><code>190ms</code> fade + <code>210ms</code> slide-up (hides to idle in embedded mode)</span></div>
</div>

| Visual Mode | Status Capsule | Primary Accent | Behaviors |
| --- | --- | --- | --- |
| `typing` | `Responding` | Violet `#A878FF` | Kinetic beam (`0.72` speed), 3-dot thinking indicator before first token, spring resize, auto-scroll ON |
| `speaking` | `Speaking` | Cyan `#38DAFF` | Kinetic beam (`0.52` speed), pulsing mute icon, footer switches to `Voice Sync Active`, live word pill highlight |
| `completed` | `Ready` | Cyan `#00E0FF` | Completion light-wave + separator pulse, stream placeholders cleared, auto-dismiss bar starts if under 45 words |
| `dismissed` | — | — | Smooth fade + slide up (`190ms` / `210ms`), stops timers and clears highlights |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-typing.png" alt="Typing state with violet border, Responding capsule, and live streaming text" loading="lazy"><figcaption><span class="badge">Typing</span>Violet accent, "Responding" capsule</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-completed.png" alt="Completed state with cyan accent, Ready capsule, and formatted markdown" loading="lazy"><figcaption><span class="badge">Completed</span>Cyan accent, "Ready" capsule</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-tts.png" alt="Speaking state with Voice Sync Active footer and glowing tri-color word highlight pill" loading="lazy"><figcaption><span class="badge">Speaking</span>Word highlight pill + Voice Sync footer</figcaption></figure>
</div>

## Anatomy of the Popup {#typing-popup-anatomy}

Nine regions compose the Liquid Obsidian response card — header controls along the top, an animated hairline divider, the rich `AsyncTextBrowser` body, and a compact action footer at the bottom:

<div class="shot-annotated">
  <img src="/screenshots/ui/typing-popup-anatomy.png" alt="Typing Popup anatomy with numbered pins overlaid on header, separator, content, and footer" loading="lazy">
  <span class="pin" style="top: 12%; left: 7%;">1</span>
  <span class="pin" style="top: 12%; left: 26%;">2</span>
  <span class="pin" style="top: 12%; left: 41%;">3</span>
  <span class="pin" style="top: 12%; left: 93%;">4</span>
  <span class="pin" style="top: 20%; left: 50%;">5</span>
  <span class="pin" style="top: 54%; left: 50%;">6</span>
  <span class="pin" style="top: 88%; left: 10%;">7</span>
  <span class="pin" style="top: 88%; left: 77%;">8</span>
  <span class="pin" style="top: 88%; left: 89%;">9</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Status Orb (Infinity-J)</li>
  <li><span class="num">2</span>Status Capsule</li>
  <li><span class="num">3</span>Mood Pill</li>
  <li><span class="num">4</span>Close Button</li>
  <li><span class="num">5</span>Animated Separator</li>
  <li><span class="num">6</span>Rich Content Area</li>
  <li><span class="num">7</span>Esc Keycap / Voice Sync</li>
  <li><span class="num">8</span>Speaker Button</li>
  <li><span class="num">9</span>Copy Button</li>
</ul>

| Region | Component | Details |
| --- | --- | --- |
| **Status Orb** | `StatusOrb` (`30×30`) | Animated Infinity-J emblem shared with Agent Panel |
| **Status Capsule** | `_GlowingDot` + `status_tag` | Action-tinted pill showing `Responding`, `Speaking`, or `Ready` |
| **Mood Pill** | `mood_pill` | Extracted leading `[emotion]` badge (hidden when no tag is present) |
| **Close Button** | `PremiumCloseButton` (`28×28`) | Circular button with `90°` `OutBack` hover spin and rose-red highlight |
| **Animated Separator** | `AnimatedSeparator` (`1px`) | Chromatic hairline with continuous light sweep and completion flash |
| **Rich Content Area** | `AsyncTextBrowser` | Frameless `QTextBrowser` with edge scroll fades and auto-fading gradient thumb |
| **Footer Hint** | `footer_keycap` / `footer_voice_dot` | Shows `Esc close` normally, or a pulsing dot + `Voice Sync Active` during TTS |
| **Speaker Button** | `PremiumSpeakerButton` (`36×28`) | Toggles `stop` / `respeak` via `Data/tts_command.json` with pulsing active bar |
| **Copy Button** | `PremiumCopyButton` (`82×28`) | Copies clean response text with `280ms` bounce animation and green `Copied` state |

## The Mood Pill {#typing-popup-mood}

Leading `[emotion]` tags (matching `^[a-zA-Z_ -]{2,20}` — such as `[focused]`, `[happy]`, `[curious]`, or `[calm]`) are extracted into a capitalized accent pill beside the status capsule and stripped cleanly from both rendered prose and clipboard copy text.

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-mood-pills.png" alt="Three Typing Popup headers showing Focused, Happy, and Curious mood pills" loading="lazy"><figcaption><span class="badge">Moods</span>Focused · Happy · Curious</figcaption></figure>
</div>

## Rich Content Rendering {#typing-popup-markdown}

`TextParser.py` compiles markdown off-thread using `markdown2` and Pygments (`monokai` palette), while `AsyncBrowser.py` paints custom glass surfaces directly onto the viewport:

| Feature | Rendering |
| --- | --- |
| Lead paragraph | First paragraph promoted to `12.2pt` `#F8FAFC` medium weight |
| Headings (`H1–H3`) | Scaled typography (`15pt` / `13.2pt` / `12pt`) with tight spacing |
| Bold / italic / strikethrough | Inline styled with `#F8FAFC` emphasis |
| Inline `code` | Translucent slate chip (`#BAE6FD`) in `code.ttf` / `Cascadia Code` |
| Fenced code blocks | Custom-painted rounded dark card (`12px` radius), vertical tri-color accent pill, uppercase language label, Pygments syntax colors, and clickable `Copy` action (`copycode://idx`) |
| Tables | Full-width bordered grid with subtle translucent header row |
| Blockquotes | `3px` `#38BDF8` left bar, subtle cyan wash, italic text |
| Horizontal rules | Custom anti-aliased fading gradient hairline (`divider://hr`) |
| Links &amp; YouTube URLs | Clickable `#7DD3FC` links + auto-detected `616×316` preview cards and `616×308` YouTube cards with red play pill |
| Local &amp; remote images | Styled `616×308` rounded cards (with blurred backdrop for non-widescreen ratios, `domain • W×H` chip, and `Expand ⤢` badge) opening into `ImagePreviewOverlay` |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-code-block.png" alt="Code card with vertical tri-color accent pill, PYTHON header, Copy button, and Pygments syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Tri-color accent pill + PYTHON header + one-click Copy</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-markdown-table.png" alt="Markdown table with clean cell borders and translucent header row" loading="lazy"><figcaption><span class="badge">Table</span>Bordered grid with translucent header row</figcaption></figure>
</div>

### The Streaming Stabilizer {#typing-popup-streaming}

While responses stream token-by-token (`status == "typing"`), `TextParser.py` runs `normalize_streaming_fences()` and `stabilize_streaming_tail()` so unclosed triple-backtick blocks, partial `![alt](url` image tags, incomplete markdown links, and trailing raw URLs automatically render as closed code cards or animated shimmer placeholders (`loading://image`, `loading://preview`) instead of raw broken markup.

<div class="storyboard">
  <div class="frame"><div class="frame-time">Frame 1</div><div class="frame-desc"><code>```python</code> or URL starts streaming</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Frame 2</div><div class="frame-desc">Unclosed fence / URL auto-healed</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Frame 3</div><div class="frame-desc">Final Pygments card or media reveal</div></div>
</div>

## Async Image &amp; Link Previews {#typing-popup-previews}

`AsyncTextBrowser` handles media off the UI thread using URL-safe Base64 resource schemes: `img:<b64>` (direct local/remote/YouTube image cards), `preview:<b64>` (Microlink dark-mode screenshot + metadata card with OpenGraph HTML fallback), `loading://image` and `loading://preview` (30fps shimmer skeletons), `imgpreview:<b64>` (full-island modal lightbox), `divider://hr` (gradient rule), and `copycode://<idx>` (per-block clipboard copy).

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-link-preview.png" alt="Link preview card with dark hero image, title, description, and domain link" loading="lazy"><figcaption><span class="badge">Link</span>Async link preview with hero image &amp; metadata</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-youtube.png" alt="YouTube thumbnail card with centered red play button pill" loading="lazy"><figcaption><span class="badge">YouTube</span>Auto-embed with red play pill &amp; hqdefault fallback</figcaption></figure>
</div>

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-image-modal.png" alt="Full-panel ImagePreviewOverlay showing resolution pill, close button, and Open Original button" loading="lazy"><figcaption><span class="badge">Modal</span><code>ImagePreviewOverlay</code> — resolution pill + Open Original ↗ button</figcaption></figure>

| Cache / Guard | Limit / Behavior | Purpose |
| --- | --- | --- |
| Styled images (`image_cache`) | 100 entries (LRU) | Instant scroll and layout re-renders |
| Raw images (`raw_image_cache`) | 35 entries (LRU) | Full-resolution source for `ImagePreviewOverlay` |
| Failed URLs (`failed_urls`) | `30s` TTL | Prevents tight network retry loops |
| Meta cache (`meta_cache.json`) | Persistent (`Data/cache/meta_cache.json`) | Atomic background-thread save of link metadata |
| Network guards | `12s` timeout · `12 MB` max · 2 transient retries (`0.5s`, `1.5s`) | Keeps slow or huge remote assets from stalling the UI |

## Text-to-Speech Integration {#typing-popup-tts}

TTS in v3.0 runs **Deepgram Flux 48kHz PCM streaming** (`flux-vikram-hi`) with **Edge-TTS** (`hi-IN-MadhurNeural`) fallback (see [Voice Setup](/documentation/voice)). `TypingPopup` polls `Data/tts_status.json` for speaking state and `Data/tts_word_sync.json` for word-level timestamps, ticking at `30fps` (`33ms`) to paint a glowing rounded tri-color pill behind the currently spoken word and gently scroll long answers into view when speech crosses `78%` viewport height.

| TTS Engine | Status in v3.0 | Word Sync Behavior |
| --- | --- | --- |
| **Deepgram Flux (`flux-vikram-hi`)** | Primary streaming TTS (`DEEPGRAM_API_KEY`) | Plays 48kHz PCM with `playback_offset_ms` barge-in tracking; word highlight pill activates whenever `tts_word_sync.json` publishes active timings |
| **Edge-TTS (`hi-IN-MadhurNeural`)** | Automatic zero-key fallback | Audio playback, `Speaking` visual mode, and Stop/Respeak controls work; word pill highlight skips silently |

:::info icon=info
Clicking the footer **Speaker** button writes an atomic `{"action": "stop" | "respeak"}` command to `Data/tts_command.json`. Closing the popup with `Esc` or the header **Close** button automatically stops active TTS playback.
:::

## Controls &amp; Shortcuts {#typing-popup-controls}

- **Drag:** Click and drag anywhere on the popup shell to reposition (`ClosedHandCursor` while dragging); custom position stays pinned until dismissed.
- **Keyboard:** `Esc` closes `ImagePreviewOverlay` first if open, otherwise fades out the popup and stops TTS.
- **Scroll &amp; auto-follow:** Smooth scroll tracks streaming text automatically; scrolling upward (`> 6px`) pauses auto-scroll until you scroll back within `16px` of the bottom. A gradient scroll thumb fades in on hover or scroll activity.
- **Smart auto-dismiss:** Completed answers under **45 words** auto-fade after **`7.5s`** (plain text) or **`10.5s`** (rich media/code) when unhovered, not speaking, no pending requests, and preview modal closed — showing a shrinking bottom progress bar during the final **`2.6s`**. Longer answers stay open until manually dismissed.
- **Per-block &amp; full copy:** Click `Copy` inside any code card to copy only that snippet, or use the footer **Copy** button to copy the full cleaned response (with `[emotion]` tags stripped).

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-copy-btn.png" alt="Footer Copy button transitioning from default Copy state to green Copied state with checkmark" loading="lazy"><figcaption><span class="badge">Copy</span><code>PremiumCopyButton</code> — default Copy state vs. green Copied feedback</figcaption></figure>

## Architecture — Dual ZMQ + File IPC {#typing-popup-arch}

See [Architecture](/documentation/architecture) for how `TypingPopup` connects to the core runtime across embedded and standalone modes:

| Channel | Mode | Direction | Purpose |
| --- | --- | --- | --- |
| `TYPING_UPDATE` over ZMQ (`:5555`) | Embedded (default in `AgentPanel.py`) | Agent → Resident `TypingPopup` | Low-latency streaming updates and `handoff_rect` morphing |
| `Data/typing_status.json` | Standalone fallback (`Popup.py`) | Agent → Popup | `QFileSystemWatcher` + mtime-polled response updates |
| `Data/tts_status.json` | Both | TTS → Popup | Active speaking flag + last spoken text |
| `Data/tts_word_sync.json` | Both | TTS → Popup | Sentence ID, start timestamp, duration, and word offsets |
| `Data/tts_command.json` | Both | Popup → TTS | Atomic `stop` / `respeak` control commands |

## Performance &amp; Premium Details {#typing-popup-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Shared `IslandContainer` &amp; `StatusOrb`** | Runs inside the resident AgentPanel Qt process | Zero process-spawn flicker during AgenticBrain handoff |
| **60fps damped spring physics** | Smoothly animates width (`540`/`600`/`720px`) and height (`196px`–`82%` screen) | No abrupt geometry jumps while streaming |
| **Cancellable `ParserWorker` (`QThread`)** | Moves `markdown2` + Pygments highlighting off the UI thread with `22ms` debounce | Fluid 60fps animations even on large code blocks |
| **Multi-pass smooth downscaling &amp; reveal** | Iteratively downscales HiDPI images and plays a 60fps scale/opacity reveal | Crisp cards without aliasing or abrupt pop-in |
| **LRU image &amp; background meta cache** | Caches 100 styled cards, 35 raw images, and atomic `meta_cache.json` writes | Fast repeat renders with zero disk-write stalls |

## Troubleshooting the Popup {#typing-popup-trouble}

<details class="faq"><summary>FastBrain answers don't open Typing Popup{{icon:add}}</summary><div class="faq-body">Expected in v3.0. FastBrain replies route to the compact <code>FastHudPill</code> (which expands into a lightweight reply card), keeping Typing Popup dedicated to richer AgenticBrain responses.</div></details>

<details class="faq"><summary>Local generated image doesn't render or causes flicker{{icon:add}}</summary><div class="faq-body">v3.0 defers the local-image reveal timer via <code>QTimer.singleShot(0, ...)</code> to avoid Qt's re-entrant document update crash. Check <code>jarvis logs --source panel</code> and <code>jarvis logs --source fault</code> (see <a href="/documentation/cli">CLI Commands</a>) if a local file fails to load.</div></details>

<details class="faq"><summary>Link preview cards stay on "Loading Link Preview..."{{icon:add}}</summary><div class="faq-body">Microlink requests time out after 12 seconds and automatically fall back to direct OpenGraph HTML scraping. Delete <code>Data/cache/meta_cache.json</code> if stale preview metadata persists.</div></details>

<details class="faq"><summary>Word highlight pill doesn't move with speech{{icon:add}}</summary><div class="faq-body">The glowing word highlight pill activates only when <code>Data/tts_word_sync.json</code> emits active word timings. Audio playback, Stop/Respeak, and Copy controls continue working normally without timestamps.</div></details>