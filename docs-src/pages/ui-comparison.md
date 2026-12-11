---
title: "UI Comparison"
description: "Side-by-side comparison of all four JARVIS UI components: Agent Panel, Typing Popup, STT Popup, Input Popup. IPC mechanisms, positioning, persistence, and interaction models."
updated: "2026-11-07"
published: "2026-11-01"
proficiency: "Intermediate"
---
# UI Comparison {#ui-comparison}

All four JARVIS UI components are independent processes with their own IPC mechanism. Crashing one doesn't take down the others — a deliberate resilience choice.

## Side-by-side {#ui-comparison-table}

| Feature | Agent Panel | Typing Popup | STT Popup | Input Popup |
| --- | --- | --- | --- | --- |
| **Direction** | Output (live) | Output (final) | Input (voice) | Input (text) |
| **IPC** | ZMQ TCP | File JSON | UDP socket | Subprocess stdout |
| **Position** | Top center | Top center | Bottom center | Bottom center |
| **Clickable** | Yes (HITL, drag) | Yes (drag, copy) | **No** (click-through) | Yes (typing focus) |
| **Persistent** | While loop active | Until dismissed | While speaking | While dialog open |
| **Multi-instance** | One | One | One | One per invocation |
| **Can overlap** | Yes | Yes | Yes | Blocks (modal) |
| **Interaction** | Read + HITL | Read + copy | None | Type + Enter |

## How they connect {#ui-comparison-flow}

<div class="arch-flow">
          <div class="arch-flow-row">
            <span class="arch-flow-label">Input</span>
            <span class="arch-flow-node accent">STT Popup</span>
            <span class="arch-flow-arrow">or</span>
            <span class="arch-flow-node accent">Input Popup</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node purple">Agent Loop</span>
          </div>
          <div class="arch-flow-row">
            <span class="arch-flow-label">Output</span>
            <span class="arch-flow-node purple">Agent Loop</span>
            <span class="arch-flow-arrow">→</span>
            <span class="arch-flow-node green">Agent Panel</span>
            <span class="arch-flow-arrow">+</span>
            <span class="arch-flow-node green">Typing Popup</span>
          </div>
        </div>

:::success icon=check_circle
**Independent processes.** A frozen Typing Popup doesn't stop the Agent Panel from showing live thoughts. A crashed Agent Panel doesn't stop STT from transcribing. If one crashes, the others keep running — and JARVIS auto-restarts the failed one via ServiceWatchdog.
:::

## Which input should you use? {#ui-comparison-choose}

| Scenario | Best Option |
| --- | --- |
| Hands busy, quick command | STT Popup — voice |
| Complex, multi-line command | Input Popup — text + Shift+Enter |
| Precise technical query | Input Popup — code formatting |
| Casual "hey Jarvis" | STT Popup — wake word |
| Drafting emails | Input Popup — long form |
| Away from keyboard | STT Popup + Telegram bot |
