---
title: "Typing Popup"
description: "JARVIS OS Agent v3.0 Typing Popup: dual-mode resident AgenticBrain response surface inside AgentPanel over TYPING_UPDATE ZMQ with 60fps spring sizing, capture exclusion, markdown streaming stabilizer, and standalone file-IPC fallback."
updated: "2027-01-01"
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
  <p>The Typing Popup is JARVIS's rich Markdown response surface for <strong>AgenticBrain</strong> replies — streaming syntax-highlighted code blocks, tables, async image and link previews, and mood pills inside the shared Liquid Obsidian <code>IslandContainer</code>. In v3.0, it runs as a <strong>resident embedded view</strong> inside <a href="/documentation/agent-panel">Agent Panel</a> with smooth morphing handoff, while keeping standalone file-IPC support intact. Quick <strong>FastBrain</strong> replies now render in the compact Stage 2 <code>FastHudPill</code> instead.</p>
</div>

<div class="ui-feature-grid">
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:sync}}</div><h4>Embedded or Standalone</h4><p>Hosted inside AgentPanel via <code>TYPING_UPDATE</code> ZMQ for instant handoff, or runnable standalone via <code>Data/typing_status.json</code>.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:stream}}</div><h4>Token Streaming &amp; 60fps Spring</h4><p>Auto-heals partial markdown mid-stream while smoothly animating window height at 60fps.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:image}}</div><h4>Async Previews (Crash-Safe)</h4><p>YouTube thumbnails, link cards, and local/remote image cards load asynchronously with v3.0 Qt re-entrancy crash fixes.</p></div>
  <div class="ui-feature-card"><div class="icon-wrap">{{icon:visibility_off}}</div><h4>Capture Excluded</h4><p>Excluded from desktop screen captures so GUI observations always see underlying applications cleanly.</p></div>
</div>

:::info icon=info
**AgenticBrain vs. FastBrain split.** In v3.0, `CommandHandler.py` routes **FastBrain** quick replies and statuses to the `48px` Stage 2 **`FastHudPill`** (`update_fast_reply` / `update_fast_status`) and reserves **`TypingPopup`** (`update_typing_status`) for richer **AgenticBrain** answers.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-hero.png" alt="Typing Popup showing streaming response with code block and image card rendering" loading="lazy"><figcaption><span class="badge">Live</span>Typing Popup mid-stream — code block + image card</figcaption></figure>

## When It Appears {#typing-popup-when}

- **Embedded mode (default in v3.0):** receives live `TYPING_UPDATE` messages over the AgentPanel ZMQ bridge and morphs seamlessly out of the active Agent Panel shell
- **Standalone file-IPC mode:** triggers whenever `Data/typing_status.json` updates with `{status: "typing", text: "..."}` or `"completed"`
- **Auto-positioned** horizontally centered near the top — unless dragged
- **QThread-safe** async markdown parsing and preview loading so the 60fps shell never freezes

## The Response Lifecycle {#typing-popup-states}

<div class="arch-flow">
  <div class="arch-flow-row"><span class="arch-flow-label">State 1</span><span class="arch-flow-node accent">TYPING</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Purple orb, auto-scroll, 60fps spring height growth</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">State 2</span><span class="arch-flow-node green">COMPLETED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Green check, final render, scroll unlocks</span></div>
  <div class="arch-flow-row"><span class="arch-flow-label">State 3</span><span class="arch-flow-node">DISMISSED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Smooth fade out (returns to idle in embedded mode)</span></div>
</div>

| State | Status Tag | Orb Color | Auto-Behaviors |
| --- | --- | --- | --- |
| `typing` | "Jarvis Responding" | Purple `#BF5AF2` | Auto-scroll ON, spring height growth, idle counter reset |
| `completed` | "Response Ready" | Green `#30D158` | Scroll unlocks, final render, idle counter starts |
| `dismissed` | — | — | Smooth fade out |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-typing.png" alt="Typing state with purple orb and streaming text" loading="lazy"><figcaption><span class="badge">Typing</span>Purple orb, streaming text</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-completed.png" alt="Completed state with green check and final markdown" loading="lazy"><figcaption><span class="badge">Completed</span>Green check, final markdown</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-tts.png" alt="TTS active with word highlighted in purple" loading="lazy"><figcaption><span class="badge">TTS</span>Word highlighted when timings are available</figcaption></figure>
</div>

## Anatomy of the Popup {#typing-popup-anatomy}

<div class="shot-annotated">
  <img src="/screenshots/ui/typing-popup-anatomy.png" alt="Typing Popup anatomy with numbered pins overlaid" loading="lazy">
  <span class="pin" style="top: 12%; left: 5%;">1</span>
  <span class="pin" style="top: 12%; left: 18%;">2</span>
  <span class="pin" style="top: 12%; left: 32%;">3</span>
  <span class="pin" style="top: 12%; left: 76%;">4</span>
  <span class="pin" style="top: 12%; left: 84%;">5</span>
  <span class="pin" style="top: 12%; left: 92%;">6</span>
  <span class="pin" style="top: 18%; left: 50%;">7</span>
  <span class="pin" style="top: 55%; left: 50%;">8</span>
  <span class="pin" style="top: 85%; left: 50%;">9</span>
</div>

<ul class="anatomy-legend">
  <li><span class="num">1</span>Status Orb</li>
  <li><span class="num">2</span>Status Tag</li>
  <li><span class="num">3</span>Mood Pill</li>
  <li><span class="num">4</span>Speaker Button</li>
  <li><span class="num">5</span>Copy Button</li>
  <li><span class="num">6</span>Close Button</li>
  <li><span class="num">7</span>Separator</li>
  <li><span class="num">8</span>Content Area</li>
  <li><span class="num">9</span>Preview Overlay</li>
</ul>

## The Mood Pill {#typing-popup-mood}

Leading `[emotion]` tags (such as `[focused]`, `[cheerful]`, `[calm]`, or `[sad]`) are extracted into a compact pill beside the status tag and stripped from both rendered prose and copied clipboard text.

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-mood-pills.png" alt="Three mood pills showing Focused, Happy, and Curious variants" loading="lazy"><figcaption><span class="badge">Moods</span>Focused · Happy · Curious</figcaption></figure>
</div>

## Rich Content Rendering {#typing-popup-markdown}

| Feature | Rendering |
| --- | --- |
| Headings (H1–H6) | Size-scaled, accent bottom border on H1 |
| Bold / italic / strikethrough | Inline styled |
| Inline `code` | Dark chip, monospace |
| Fenced code blocks | Traffic-light header, language label, syntax highlighting |
| Tables | Bordered grid with subtle header row |
| Blockquotes | Left accent border, italic |
| Bullet / numbered lists & checkboxes | Nested indentation, `☐` / `☑` glyphs |
| Links & YouTube URLs | Clickable external links + auto-detected thumbnail cards |
| Local & remote images | Styled rounded cards with full-screen preview modal (re-entrancy crash fixed in v3.0) |

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-code-block.png" alt="Code block with traffic lights, PYTHON label, and syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Traffic lights + PYTHON label + syntax highlight</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-markdown-table.png" alt="Markdown table with proper cell borders and header row" loading="lazy"><figcaption><span class="badge">Table</span>Bordered grid with header row</figcaption></figure>
</div>

### The Streaming Stabilizer {#typing-popup-streaming}

While responses stream token-by-token, unclosed code fences, partial image tags, and trailing URLs are auto-healed before rendering so the layout never breaks mid-stream.

<div class="storyboard">
  <div class="frame"><div class="frame-time">Frame 1</div><div class="frame-desc"><code>```py</code> starts streaming</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Frame 2</div><div class="frame-desc">Unclosed fence auto-healed</div></div>
  <span class="arrow">→</span>
  <div class="frame"><div class="frame-time">Frame 3</div><div class="frame-desc">Final syntax-highlighted block</div></div>
</div>

## Async Image & Link Previews {#typing-popup-previews}

Four internal URL schemes drive non-blocking previews: `img://<url>` (direct image card), `preview://<url>` (link preview card fetched via Microlink with OpenGraph fallback), `loading://image` (shimmer placeholder), and `imgpreview://<url>` (full-panel modal).

<div class="gallery-row">
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-link-preview.png" alt="Link preview card with hero image, title, description, and domain" loading="lazy"><figcaption><span class="badge">Link</span>Async link preview with hero image</figcaption></figure>
  <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-youtube.png" alt="YouTube thumbnail card with red play button pill" loading="lazy"><figcaption><span class="badge">YouTube</span>Auto-embed with red play pill</figcaption></figure>
</div>

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-image-modal.png" alt="Image preview modal with resolution label and Open Original button" loading="lazy"><figcaption><span class="badge">Modal</span>Full-panel image preview with resolution + Open button</figcaption></figure>

| Cache | Size | TTL | Purpose |
| --- | --- | --- | --- |
| Styled images | 100 (LRU) | Until evicted | Smooth scroll re-renders |
| Raw images | 35 (LRU) | Until evicted | Source for resize re-styling |
| Failed URLs | Unbounded | 30s | Avoid retry loops |
| Meta cache | Persistent | `Data/cache/meta_cache.json` | Cached link preview metadata |

## Text-to-Speech Integration {#typing-popup-tts}

TTS in v3.0 runs **Deepgram Flux 48kHz PCM streaming** (`flux-vikram-hi`) with **Edge-TTS** (`hi-IN-MadhurNeural`) fallback. The popup listens to `Data/tts_status.json` for speaking state and `Data/tts_word_sync.json` for word-level highlighting whenever the active engine provides word timestamps.

| TTS Engine | Status in v3.0 | Word Sync Behavior |
| --- | --- | --- |
| **Deepgram Flux (`flux-vikram-hi`)** | Primary streaming TTS (`DEEPGRAM_API_KEY`) | Plays 48kHz PCM with `playback_offset_ms` barge-in tracking; word highlighting activates only when `tts_word_sync.json` publishes active timings |
| **Edge-TTS (`hi-IN-MadhurNeural`)** | Automatic zero-key fallback | Audio playback and speaker controls work; word-level highlighting is skipped silently |

:::info icon=info
When word timings are unavailable, audio playback, stop/respeak controls, and copy actions remain fully functional without errors.
:::

## Controls & Shortcuts {#typing-popup-controls}

- **Drag:** Click and drag non-interactive areas of the header/shell to reposition.
- **Keyboard:** `Esc` closes the image preview modal first, then dismisses the popup.
- **Auto-scroll:** Follows streaming output until you scroll up; re-enables when you return to the bottom.
- **Auto-dismiss:** Short completed answers under 45 words auto-fade when unhovered, idle, not speaking, and preview modal closed. Longer answers remain open until dismissed.

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-copy-btn.png" alt="Copy button showing transition from Copy to Copied state" loading="lazy"><figcaption><span class="badge">Copy</span>Copy button in "✓ Copied" feedback state</figcaption></figure>

## Architecture — Dual ZMQ + File IPC {#typing-popup-arch}

| Channel | Mode | Direction | Purpose |
| --- | --- | --- | --- |
| `TYPING_UPDATE` over ZMQ | Embedded (default in AgentPanel) | Agent → Resident TypingPopup | Low-latency streaming updates and morph handoff |
| `Data/typing_status.json` | Standalone fallback | Agent → Popup | File-triggered response updates |
| `Data/tts_status.json` | Both | TTS → Popup | Speaking state + text |
| `Data/tts_word_sync.json` | Both | TTS → Popup | Word-level timings (when emitted) |
| `Data/tts_command.json` | Both | Popup → TTS | Stop / respeak control |

## Performance & Premium Details {#typing-popup-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **Shared `IslandContainer` & `StatusOrb`** | Reuses AgentPanel Liquid Obsidian shell | Zero process-spawn flicker during Agentic handoff |
| **60fps spring sizing** | Smooth eased window growth | No layout snapping |
| **Async markdown worker (`QThread`)** | Moves Pygments + `markdown2` off the UI thread | Keeps streaming responsive on large code blocks |
| **Streaming tail stabilizer** | Auto-closes incomplete markdown syntax | Zero broken mid-stream markup |
| **LRU image & persistent meta cache** | Caches rendered cards and link metadata | Fast repeat renders |

## Troubleshooting the Popup {#typing-popup-trouble}

<details class="faq"><summary>FastBrain answers don't open Typing Popup{{icon:add}}</summary><div class="faq-body">Expected in v3.0. FastBrain responses route to the compact <code>FastHudPill</code> to avoid opening a full window for quick queries; Typing Popup handles richer AgenticBrain responses.</div></details>

<details class="faq"><summary>Local generated image doesn't render or causes flicker{{icon:add}}</summary><div class="faq-body">v3.0 includes a fix for Qt's re-entrant document update crash on local images. Inspect <code>jarvis logs --source panel</code> and <code>jarvis logs --source fault</code> if any rendering error appears.</div></details>

<details class="faq"><summary>Images stay on "Loading Image..."{{icon:add}}</summary><div class="faq-body">Microlink may be slow or rate-limited; the fallback OpenGraph scraper handles direct loads. Clear <code>Data/cache/meta_cache.json</code> if stale entries persist.</div></details>

<details class="faq"><summary>Word highlight doesn't move with speech{{icon:add}}</summary><div class="faq-body">Highlight sync activates only when <code>Data/tts_word_sync.json</code> publishes active word timings. Audio playback and controls work normally regardless.</div></details>