---
title: "Typing Popup"
description: "JARVIS Typing Popup: file-IPC response surface with token streaming, TTS word sync, async image and link previews, markdown streaming stabilizer, and LRU image cache."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# Typing Popup {#typing-popup}

<div class="ui-hero-banner">
          <div class="badge-row">
            <span class="ui-hero-badge live"><span class="dot"></span>Live</span>
            <span class="ui-hero-badge">{{icon:description}}File IPC</span>
            <span class="ui-hero-badge">{{icon:graphic_eq}}TTS Word Sync</span>
            <span class="ui-hero-badge">{{icon:image}}Async Previews</span>
          </div>
          <div class="ui-hero-title">The Typing Popup</div>
          <p>The Typing Popup is JARVIS's response surface — the premium floating window where the agent's final answer streams in character-by-character, with live markdown rendering, syntax-highlighted code blocks, async image previews, and word-by-word text-to-speech highlighting. Where the Agent Panel shows what JARVIS is thinking, the Typing Popup shows what it's saying.</p>
        </div>

<div class="ui-feature-grid">
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:stream}}</div><h4>Token Streaming</h4><p>Text appears as it's generated — markdown heals mid-stream.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:graphic_eq}}</div><h4>TTS Word Sync</h4><p>Every spoken word highlights in real-time, synced to audio.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:image}}</div><h4>Async Previews</h4><p>YouTube thumbnails, link cards, image cards — all fetched in background.</p></div>
          <div class="ui-feature-card"><div class="icon-wrap">{{icon:auto_awesome}}</div><h4>Smart Self-Dismiss</h4><p>Fades out after 6s on short responses, stays on long ones.</p></div>
        </div>

:::info icon=info
**Read-only surface.** The popup doesn't accept input — you talk to JARVIS via the Agent Panel or voice. It's auto-positioned and self-managing.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-hero.png" alt="Typing Popup showing streaming response with code block and image card rendering" loading="lazy"><figcaption><span class="badge">Live</span>Typing Popup mid-stream — code block + image card</figcaption></figure>

## When It Appears {#typing-popup-when}

- **File-triggered:** appears the moment `Data/typing_status.json` receives `{status: "typing", text: "..."}`
- **Auto-shows** on `"typing"` or `"completed"` status change
- **Re-shows** if the file is re-written while the popup is fading out
- **Re-renders live** as the `text` field grows
- **Always centered** horizontally, 36px from top — unless dragged
- **Slides down + fades in** (320ms quint-eased entry)

:::warning icon=warning
**File-driven, not socket-driven.** The popup is entirely file-triggered — no ZMQ, no IPC server. If `Data/typing_status.json` is never written by the agent, the popup will never appear. This makes it safe to run standalone and easy to test manually.
:::

## The Response Lifecycle {#typing-popup-states}

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">State 1</span><span class="arch-flow-node accent">TYPING</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Purple orb, auto-scroll, height animates up</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">State 2</span><span class="arch-flow-node green">COMPLETED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Green check, final render, scroll unlocks</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">State 3</span><span class="arch-flow-node">DISMISSED</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">250ms fade out, app exits if standalone</span></div>
        </div>

| State | Status Tag | Orb Color | Auto-Behaviors |
| --- | --- | --- | --- |
| `typing` | "Jarvis Responding" | Purple `#BF5AF2` | Auto-scroll ON, height animates up, idle counter reset |
| `completed` | "Response Ready" | Green `#30D158` | Scroll unlocks, final render, idle counter starts |
| `dismissed` | — | — | 250ms fade out, app exits |

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-typing.png" alt="Typing state with purple orb and streaming text" loading="lazy"><figcaption><span class="badge">Typing</span>Purple orb, streaming text</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-completed.png" alt="Completed state with green check and final markdown" loading="lazy"><figcaption><span class="badge">Completed</span>Green check, final markdown</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-tts.png" alt="TTS active with word highlighted in purple" loading="lazy"><figcaption><span class="badge">TTS</span>Word highlighted in accent color</figcaption></figure>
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

If the agent's response starts with an `[emotion]` tag (2-20 chars, alphanumeric + space + hyphen + underscore), it's extracted and displayed as a rounded pill next to the status tag. Common emotions include:

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-mood-pills.png" alt="Three mood pills showing Focused, Happy, and Curious variants" loading="lazy"><figcaption><span class="badge">Moods</span>Focused · Happy · Curious</figcaption></figure>
        </div>

- Example: `[focused] Let me analyze that codebase...` → pill shows `Focused`
- **Stripped from rendered text** — users never see the raw tag
- **Stripped from copy text** — clipboard gets clean response only
- Hidden automatically when no emotion tag is present

:::success icon=check_circle
**Cosmetic layer.** The mood pill doesn't affect agent behavior — it just makes the popup feel alive. Especially effective during long responses where `[focused]` shifts to `[confident]` at the end.
:::

## Rich Content Rendering {#typing-popup-markdown}

| Feature | Rendering |
| --- | --- |
| Headings (H1-H6) | Size-scaled, purple bottom-border on H1 |
| Bold / italic / strikethrough | Inline styled |
| Inline `code` | Dark chip, purple text, monospace |
| Fenced code blocks | Traffic-light header, language label, monokai syntax |
| Tables | Bordered grid, header row with 7% white bg |
| Blockquotes | Left purple border, italic, tinted bg |
| Bullet / numbered lists | Nested indentation, custom bullets |
| Links | Purple, underlined, click opens in external browser |
| Images (URL, path) | Rendered as styled card, click opens full preview |
| YouTube URLs | Auto-detected, thumbnail with play button |
| Checkboxes | ☐ / ☑ glyphs |

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-code-block.png" alt="Code block with traffic lights, PYTHON label, and syntax highlighting" loading="lazy"><figcaption><span class="badge">Code</span>Traffic lights + PYTHON label + monokai</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-markdown-table.png" alt="Markdown table with proper cell borders and header row" loading="lazy"><figcaption><span class="badge">Table</span>Bordered grid with header row</figcaption></figure>
        </div>

### The Streaming Stabilizer {#typing-popup-streaming}

While text is streaming, markdown is often **incomplete** — unclosed code fences, partial links, broken image syntax. The parser auto-heals on every render:

<div class="storyboard">
          <div class="frame"><div class="frame-time">Frame 1</div><div class="frame-desc">User sees: <code>```py</code> start, code streaming</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">Frame 2</div><div class="frame-desc">Partial fence auto-closed, renders as block</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">Frame 3</div><div class="frame-desc">Full render, syntax highlighting active</div></div>
        </div>

:::success icon=check_circle
**No broken renders.** Unclosed code fences auto-append `````, partial image syntax is replaced with a "Loading Image..." card, trailing URLs become link preview placeholders. Users never see a broken UI, even if markdown is 40% complete.
:::

## Async Image & Link Previews {#typing-popup-previews}

Four custom URL schemes drive the preview system:

| Scheme | Purpose | Renderer |
| --- | --- | --- |
| `img://<url>` | Direct image | Styled rounded card with domain + resolution footer |
| `preview://<url>` | Link preview card | 420×286 card with hero image + title + description |
| `loading://image` | Placeholder | Animated "Loading..." shimmer while fetching |
| `imgpreview://<url>` | Full-screen click | Opens the modal overlay |

### Link preview pipeline

1. **Microlink API attempt** — fetches title, description, image, publisher from the target URL.
2. **Fallback: direct scrape** — if Microlink fails or times out, fetches the raw URL and parses OpenGraph tags.
3. **Hero image fetch** — if an image URL is found, a second async request downloads it.
4. **Card render** — composes a 420×286 card: hero (192px) + title + description + domain pill.
5. **Cache** — meta cached in `Data/cache/meta_cache.json`, styled image cached in LRU.

<div class="gallery-row">
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-link-preview.png" alt="Link preview card with hero image, title, description, and domain" loading="lazy"><figcaption><span class="badge">Link</span>Async link preview with hero image</figcaption></figure>
          <figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-youtube.png" alt="YouTube thumbnail card with red play button pill" loading="lazy"><figcaption><span class="badge">YouTube</span>Auto-embed with red play pill</figcaption></figure>
        </div>

### YouTube auto-embed

- Any YouTube URL (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`) auto-extracted for the 11-char video ID
- Thumbnail fetched from `maxresdefault.jpg`, fallback to `hqdefault.jpg`
- Rendered with centered red YouTube play button pill (58×40)
- Click opens the actual YouTube URL in external browser

### Image preview modal

Click any image card to open the full-panel overlay with:

- **Top bar:** resolution label (`1920 × 1080 px`) + close X
- **Center:** full image scaled to fit
- **Bottom bar:** "Open Original ↗" button (opens source URL in browser)
- **Close:** click anywhere OR press Esc

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-image-modal.png" alt="Image preview modal with resolution label and Open Original button" loading="lazy"><figcaption><span class="badge">Modal</span>Full-panel image preview with resolution + Open button</figcaption></figure>

### Caching strategy

| Cache | Size | TTL | Purpose |
| --- | --- | --- | --- |
| Styled images | 100 (LRU) | Until evicted | Fast re-render on scroll |
| Raw images | 35 (LRU) | Until evicted | Source for re-styling on resize |
| Failed URLs | ∞ | 30s | Avoid retrying bad URLs |
| Meta cache | ∞ | Persistent | Link preview metadata |

## Text-to-Speech Integration {#typing-popup-tts}

When TTS is configured, every spoken word highlights in real-time — perfectly synced to the audio, not estimated. This is done via a dedicated `tts_word_sync.json` channel that carries word-level timings from the TTS engine.

<div class="arch-flow">
          <div class="arch-flow-row"><span class="arch-flow-label">Step 1</span><span class="arch-flow-node accent">TTS Status</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Popup starts 33ms highlight ticker</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Step 2</span><span class="arch-flow-node purple">Word Sync</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Popup builds char-span map for sentence</span></div>
          <div class="arch-flow-row"><span class="arch-flow-label">Step 3</span><span class="arch-flow-node green">Highlight</span><span class="arch-flow-arrow">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Current word gets accent bg via ExtraSelection</span></div>
        </div>

<div class="storyboard">
          <div class="frame"><div class="frame-time">0.00s</div><div class="frame-desc">"The" highlighted</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">0.15s</div><div class="frame-desc">"function" highlighted</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">0.48s</div><div class="frame-desc">"returns" highlighted</div></div>
          <span class="arrow">→</span>
          <div class="frame"><div class="frame-time">0.72s</div><div class="frame-desc">"a" highlighted</div></div>
        </div>

:::success icon=bolt
**Frame-perfect.** The TTS engine reports its own word timings, so the highlight is exact — even at 2× speed or with pauses mid-sentence. No estimated timing, no drift.
:::

### Word-sync compatibility

| TTS Provider | Word Sync Supported | Notes |
| --- | --- | --- |
| Sarvam | ✅ Yes | Native word timings |
| Deepgram | ✅ Yes | Native word timings |
| Edge TTS | ❌ No | No timings — no highlight |
| Azure TTS | ✅ Yes | Via WordBoundary events |

:::warning icon=warning
If the TTS provider doesn't support word timings, the **audio still plays** and the **speaker button still works** — only the word highlight is silently skipped. Nothing breaks.
:::

## Controls & Shortcuts {#typing-popup-controls}

### Dragging

<div class="kbd-chord"><kbd class="kbd-key">Click &amp; drag</kbd><span class="kbd-plus">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Reposition popup (except on buttons/links)</span></div>

### Keyboard

<div class="kbd-chord"><kbd class="kbd-key">Esc</kbd><span class="kbd-plus">→</span><span style="color: var(--text-dim); font-size: 0.88rem;">Close modal, then fade out popup</span></div>

### Scrolling

- **Auto-scroll ON** while typing — always scrolls to bottom
- **Scroll up** — auto-scroll turns OFF (respects reading)
- **Scroll to bottom** — auto-scroll re-enables
- **Smooth animation** — cubic-eased, 25% distance per tick at 60fps

### Auto-dismiss conditions

| Condition | Value |
| --- | --- |
| Status | `completed` |
| Mouse not hovering | Required |
| TTS not speaking | Required |
| Preview modal closed | Required |
| Word count | 0 < words < 45 |
| Idle duration | > 360 ticks (~6 seconds) |

:::info icon=info
**45-word threshold.** Long answers stay visible (user is reading), short answers disappear (user already read it). Hover over the popup to reset the idle counter and keep it visible.
:::

<figure class="screenshot-frame"><img src="/screenshots/ui/typing-popup-copy-btn.png" alt="Copy button showing transition from Copy to Copied state" loading="lazy"><figcaption><span class="badge">Copy</span>Copy button in "✓ Copied" feedback state</figcaption></figure>

## Architecture — File-Based IPC {#typing-popup-arch}

Unlike the Agent Panel (ZMQ), the Typing Popup uses **file-based IPC**. Four independent JSON channels carry all data:

| File | Direction | Writer | Purpose |
| --- | --- | --- | --- |
| `Data/typing_status.json` | Agent → Popup | Agent loop | Response text + status |
| `Data/tts_status.json` | TTS → Popup | TTS engine | Speaking state + text |
| `Data/tts_word_sync.json` | TTS → Popup | TTS engine | Word-level timings |
| `Data/tts_command.json` | Popup → TTS | Popup | Stop / respeak commands |

:::info icon=info
**Why files, not ZMQ?** The Typing Popup is a **separate process** that runs standalone. File IPC means it can start before the agent, survive agent restarts, and be tested with nothing more than `echo '{...}' > Data/typing_status.json`. The trade-off is slightly higher latency (~16ms poll) — imperceptible for text.
:::

:::success icon=check_circle
**Dual detection.** QFileSystemWatcher fires immediately on file write AND a 16ms master timer polls `mtime` every 144ms as a fallback — in case watch events are lost on network drives. Belt + suspenders.
:::

## Performance & Premium Details {#typing-popup-perf}

| Technique | What it does | Impact |
| --- | --- | --- |
| **16ms master timer** | Single timer drives RGB, height, scroll, polling, word highlight | 60fps with one loop |
| **Async markdown worker** | Pygments + markdown2 on a QThread | No UI stall on large code blocks |
| **Debounced parse** | 28ms debounce; cancels in-flight worker | Prevents N workers queuing |
| **Streaming tail stabilizer** | Repairs partial markdown on every render | No flicker mid-stream |
| **Styled image cache** | 100 LRU entries with DPR-aware pixmaps | Zero repaint on scroll |
| **Meta cache persistence** | Disk-backed link preview metadata | Instant on second view |
| **Height animation** | Eased 26% per tick to target | Smooth expansion |
| **Dirty region tracking** | QTextDocument invalidates changed blocks only | Only repaints diffs |

## Troubleshooting the Popup {#typing-popup-trouble}

<details class="faq"><summary>Popup never appears{{icon:add}}</summary><div class="faq-body">Check that <code>Data/typing_status.json</code> exists with <code>{"status": "typing", "text": "..."}</code>. If the file exists but the popup doesn't show, check Qt logs for <code>OpenType support missing</code> — the font may be corrupted.</div></details>

<details class="faq"><summary>Images stay as "Loading Image..." forever{{icon:add}}</summary><div class="faq-body">Microlink API may be down or rate-limited. Images still load directly via fallback scraper. Check <code>Data/cache/meta_cache.json</code> for stale entries and delete if needed.</div></details>

<details class="faq"><summary>Word highlight doesn't sync with audio{{icon:add}}</summary><div class="faq-body">Verify <code>Data/tts_word_sync.json</code> is being written by the TTS engine. If <code>active: false</code> persists, the TTS provider doesn't support word timings — check the compatibility table above. Edge TTS doesn't support it; Sarvam and Deepgram do.</div></details>

<details class="faq"><summary>Popup flashes then disappears{{icon:add}}</summary><div class="faq-body">Word count is under 45 and you're not hovering. Hover to lock it open, or increase the response length. This is intended behavior for short answers.</div></details>

<details class="faq"><summary>Copy button copies wrong text{{icon:add}}</summary><div class="faq-body">If the response starts with <code>[emotion]</code>, verify the tag matches the regex <code>^\[[a-zA-Z_ -]{2,20}\]</code>. Malformed tags (like <code>[happy_emoji_😀]</code>) are not stripped.</div></details>
