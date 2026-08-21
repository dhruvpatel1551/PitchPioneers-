# PITCHLITE 🚀
### *"Build it. Refine it. Pitch it."*

[![PS-205: PitchLite](https://img.shields.io/badge/Problem%20Statement-PS--205%3A%20PitchLite-8B5CF6)](https://github.com)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-3B82F6)](https://nodejs.org)
[![AI Powered](https://img.shields.io/badge/AI-Configurable%20%28Gemini%20%2F%20OpenAI%29-EC4899)](https://github.com)
[![Fallback Engine](https://img.shields.io/badge/Offline%20Uptime-100%25%20Fallback-10B981)](https://github.com)
[![Storage](https://img.shields.io/badge/Storage-LocalStorage-F59E0B)](https://github.com)

---

## 1. About PitchLite
**PitchLite** is a college hackathon web application that turns raw ideas into structured, high-impact, presentation-ready **30-second** and **60-second** pitches with real-time AI guidance, pitch coaching audits, and practice timers.

It blends the intuitive simplicity of **Canva**, the structured clarity of **Notion**, and the power of a modern **AI startup product**.

---

## 2. Problem Statement (PS-205)
> **PS-205: PitchLite – One-Minute Pitch Builder**
> 
> Most students and first-time founders struggle to articulate their idea into a punchy elevator pitch. They either over-explain technical jargon or miss critical elements like the problem, target audience, differentiation, and measurable impact.

---

## 3. The Solution
PitchLite provides a **6-step guided wizard**, real-time live preview, automated AI pitch synthesis for 5 styles (*Startup, Product, Hackathon, Investor, Student*), an **AI Pitch Coach** with 5-star ratings, 6 one-click AI improvement actions, and an integrated **60-second countdown teleprompter** with optional voice practice.

---

## 4. Key Features

1. **6-Step Guided Wizard**:
   - Step 01: Raw Idea (*"What are you building?"*)
   - Step 02: Problem (*"What problem are you solving?"*)
   - Step 03: Solution (*"How does your solution solve it?"*)
   - Step 04: Target Audience (*"Who will use it?"*)
   - Step 5: USP (*"What makes your idea different?"*)
   - Step 6: Impact (*"What value does it create?"*)
2. **5 Pitch Styles**:
   - 🚀 *Startup Pitch*
   - 💡 *Product Pitch*
   - 🏆 *Hackathon Pitch*
   - 💼 *Investor Pitch*
   - 🎓 *Student Project Pitch*
3. **⚡ 1-Click Demo Ideas**:
   - *QuickSplit* (Fintech), *EcoPack* (Sustainability), *SkillSwap* (EdTech), *FoodRescue* (Campus)
4. **Desktop Live Preview**:
   - Side-by-side split screen updating on every keystroke with spoken duration & word counts.
5. **60-Second Practice Mode & Teleprompter**:
   - Circular SVG animated countdown clock (`01:00` to `00:00`).
   - Synced teleprompter with auto-scroll pacing.
   - Synthesized Web Audio API sound cues (zero external dependencies).
   - Optional Web Speech API voice recognition for practice.
   - Victory fanfare & canvas confetti celebration.
6. **My Pitches LocalStorage Vault**:
   - Full CRUD: Create, View Modal, Edit in Builder, Delete with confirmation.
   - Search by keyword and category filters.
   - Dashboard statistics: Total Pitches, Average Score, Best Score, Pitches This Week.
   - One-click copy, Web Share API, and `.txt` file export.
7. **🌗 Dark / Light Mode**:
   - Startup-grade gradient visual identity with LocalStorage memory.

---

## 5. AI Features & Coach

### Dual Pitch Synthesis
- **30-Second Pitch**: Target 60–80 words (concise hook + solution + audience).
- **60-Second Pitch**: Target 110–150 words (Hook, Problem, Solution, Audience, USP, Impact).

### 6 One-Click AI Refinement Actions
- ✨ **Make It Better**: Smooths cadence, removes filler words.
- ✂️ **Make It Shorter**: Condenses text for rapid 30s delivery.
- 🎤 **Make It More Natural**: Formats for spoken conversational rhythm.
- 🔥 **Make It More Powerful**: Injects high-impact action verbs.
- 💼 **Make It Investor-Friendly**: Highlights market opportunity, defensibility, and ROI.
- 🏆 **Make It Hackathon-Friendly**: Highlights innovation and working prototype execution.

### AI Pitch Coach
- **5-Star Rubric**: Clarity (★★★★★), Problem (★★★★★), Solution (★★★★★), USP (★★★★☆), Impact (★★★★★).
- **0–100 Overall Confidence Score** with animated SVG circular gauge.
- **💡 AI Feedback**: Constructive evaluation of strengths and opportunities.
- **📋 Improvement Suggestions**: 3 prioritized actionable tips.

---

## 6. Technology Stack

- **Frontend**: HTML5, CSS3 (Custom properties, Glassmorphism, CSS Grid/Flexbox), Vanilla JavaScript (ES6+).
- **Backend**: Node.js, Express.js.
- **AI Layer**: Configurable REST abstraction supporting Google Gemini, OpenAI, or custom LLM endpoints.
- **Storage**: Client-side `LocalStorage` (`pitchlite_pitches`).
- **Security**: Strict `.env` backend isolation (API keys are never exposed to browser clients).

---

## 7. Architecture

```
Browser (User UI)
       │
       ▼
Frontend Client (public/js/app.js)
       │
       ▼  HTTP JSON POST
Node.js / Express Server (server/server.js)
       │
       ▼
AI Service Router (server/services/aiService.js)
  ├── If AI_API_KEY is present ──► Google Gemini / OpenAI API
  └── If AI_API_KEY is absent  ──► Smart Local Fallback Engine (100% Offline Uptime)
       │
       ▼
Structured Response (JSON) ──► Frontend UI & Pitch Coach
```

---

## 8. Installation

1. Navigate to the project folder:
   ```bash
   cd PitchLite
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

---

## 9. Environment Variables

Create a `.env` file in the root folder (or copy from `.env.example`):
```bash
cp .env.example .env
```

`.env` options:
```ini
PORT=3000
AI_PROVIDER=gemini       # Options: gemini | openai | custom
AI_MODEL=gemini-1.5-flash
AI_API_KEY=your_key_here # Leave blank or set key. App works 100% with or without a key!
```

---

## 10. How to Run

### Production Mode:
```bash
npm start
```

### Development Mode (with hot reload):
```bash
npm run dev
```

Open your browser at:
👉 **`http://localhost:3000`**

*(Note: PitchLite can also be opened directly via `public/index.html` in standalone client mode!)*

---

## 11. Backend API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Health check & AI configuration status |
| `/api/ai/status` | `GET` | Reports if server is running in live AI or fallback mode |
| `/api/ai/generate-pitch` | `POST` | Generates 30s & 60s pitch, pitch score, stars, and coaching feedback |
| `/api/ai/improve-pitch` | `POST` | Transforms pitch (*shorter, powerful, natural, investor, hackathon, better*) |
| `/api/ai/coach-pitch` | `POST` | Returns 5-star rubric audit and suggestions |
| `/api/ai/shorten-pitch` | `POST` | Rapidly condenses pitch to 30-second length |

---

## 12. LocalStorage Schema (`pitchlite_pitches`)

```json
[
  {
    "id": "pitch-1718000000000",
    "title": "QuickSplit",
    "originalIdea": "App to split expenses during student trips.",
    "problem": "Students struggle to track shared expenses...",
    "solution": "QuickSplit automatically syncs receipts...",
    "audience": "College students, roommates...",
    "usp": "Zero-signup, one-tap UPI settlement...",
    "impact": "Eliminates awkward payment reminders...",
    "pitch30": "QuickSplit helps students...",
    "pitch60": "Every day, students face a critical roadblock...",
    "style": "startup",
    "score": 94,
    "feedback": "Exceptional startup clarity...",
    "createdAt": "2026-08-21T06:00:00.000Z",
    "updatedAt": "2026-08-21T06:00:00.000Z"
  }
]
```

---

## 13. Smart Fallback Mode (100% Offline Uptime)

In high-pressure college hackathon environments, internet connectivity can be unpredictable and API keys may hit rate limits.

**PitchLite guarantees 100% uptime:**
- If no `AI_API_KEY` is supplied, or if the external AI service returns an error, PitchLite automatically engages its **Smart Local Fallback Synthesizer**.
- The fallback engine structures grammatically sound 30s/60s pitches, calculates 5-star rubrics, and provides constructive tips with zero downtime or user crashes.

---

## 14. 3-Minute Hackathon Demo Script for Judges

1. **0:00 - 0:30 (Problem & Hero)**: Open landing page, showcase the gradient hero, and explain why student founders struggle with 60-second pitches.
2. **0:30 - 1:15 (6-Step Wizard)**: Click **"✨ Create My Pitch"**, click **"QuickSplit"** demo chip to instantly fill 6 fields, and demonstrate the real-time split-screen Live Preview.
3. **1:15 - 2:00 (AI Generation & Coach)**: Click **"✨ Generate AI Pitch"**, inspect the **30s vs 60s tabs**, show the **AI Pitch Coach 5-Star rubric** and 0–100 gauge.
4. **2:00 - 2:30 (AI Refinements)**: Click **"🔥 Make It More Powerful"** or **"💼 Make It Investor-Friendly"** to show instant AI transformations.
5. **2:30 - 3:00 (Practice Timer & Vault)**: Open **"▶ Practice in 60s Timer"**, start the circular countdown with synced teleprompter, demonstrate confetti explosion at 0s, and save to **"My Pitches"** vault.

---

*Designed and engineered for college hackathon problem statement PS-205.*
