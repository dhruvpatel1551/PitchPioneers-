# PitchLite

**Turn your idea into a powerful pitch.**

## Problem Statement

**PS-205: PitchLite — One-Minute Pitch Builder**

Build a browser-based web application that guides users through creating a structured one-minute pitch using prompts, and generates a clean, presentable summary — no backend, no AI API, no authentication.

## Project Objective

Give hackathon participants (and anyone with an idea) a fast, guided way to turn a rough concept into a clear, structured, one-minute pitch — complete with a live preview, a rule-based quality score, and a practice timer — entirely in the browser.

## Features

- **5-step guided wizard**: Problem → Solution → Target Audience → USP → Impact
- **Live split-screen preview** that updates as you type, before you ever hit "Generate"
- **Idea title field** used throughout the generated pitch
- **Three pitch styles**: Startup Pitch, Product Pitch, Competition Pitch — built with JS template strings, no AI involved
- **Rule-based Pitch Score (0–100)** based on completeness and level of detail, with plain-language suggestions
- **Final pitch page** with Copy, Save, Edit, and Start Timer actions
- **Circular 60-second countdown timer** with Pause / Resume / Reset / Finish
- **My Pitches** dashboard: view, edit, and delete saved pitches as cards
- **LocalStorage persistence** — pitches and theme survive a page refresh
- **Dark / light mode** toggle, remembered across sessions
- **Toast notifications** for save, copy, delete, and validation feedback
- **Fully responsive** — desktop split-screen, tablet, and single-column mobile layouts
- **Accessible**: semantic HTML, labeled fields, visible focus states, keyboard-friendly controls

## Technology Used

- HTML5
- CSS3 (custom properties, no framework)
- Vanilla JavaScript (no libraries, no build step)
- Browser LocalStorage

No React, no backend, no database, no external AI API — everything runs client-side in a single page.

## How It Works

1. **Dashboard** — entry point with an overview and recent pitches.
2. **Create Pitch** — name your idea, then answer five guided prompts one step at a time. A live preview panel on the right updates immediately as you type.
3. **Choose a pitch style** on the final step, then click **Generate Pitch**.
4. PitchLite assembles your answers into a natural-sounding paragraph using JavaScript templates (`buildPitchText`) — no AI call is made.
5. A rule-based scoring function (`calculateScore`) checks completeness and level of detail across all five sections and shows a score out of 100 with suggestions.
6. From the final pitch page you can **Copy**, **Save**, **Edit**, or start the **60-second practice timer**.
7. Saved pitches live in `localStorage` under the key `pitchlite_pitches` and appear on the **My Pitches** page, where you can view, edit, or delete them.

## Folder Structure

```
PitchLite/
│
├── index.html          # Single-page app: dashboard, builder, final pitch, timer, my pitches
│
├── css/
│   └── style.css        # Design tokens, layout, components, dark mode, responsive rules
│
├── js/
│   └── script.js         # Storage layer, wizard logic, generation, scoring, timer, UI wiring
│
├── assets/
│   └── logo.svg          # PitchLite mark
│
└── README.md
```

## How to Run

No installation or build step required.

**Option 1 — Open directly:**
Double-click `index.html`, or open it in your browser via `File → Open`.

**Option 2 — Local server (recommended for the Clipboard API to work reliably):**

```bash
cd PitchLite
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Future Improvements

- Export a saved pitch as a PDF or shareable image card
- Voice recording + playback alongside the practice timer
- Drag-and-drop reordering / tagging for saved pitches
- More pitch style templates (e.g. Elevator Pitch, Investor Pitch)
- Search and filter on the My Pitches page

## Hackathon Information

- **Problem Statement:** PS-205 — PitchLite: One-Minute Pitch Builder
- **Category:** Web application, client-side only
- **Built with:** HTML5, CSS3, Vanilla JavaScript, LocalStorage
