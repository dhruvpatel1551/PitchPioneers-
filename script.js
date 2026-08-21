/* =========================================================
   PITCHLITE — APPLICATION LOGIC
   Vanilla JS, no frameworks, no external APIs.
   Organized into: storage, state, steps config, rendering,
   navigation, builder logic, generation + scoring, timer,
   toasts, modals, and the init/event-wiring block at the end.
   ========================================================= */

/* ---------------------------------------------------------
   1. LOCAL STORAGE LAYER
   --------------------------------------------------------- */
const STORAGE_KEY = "pitchlite_pitches";
const THEME_KEY = "pitchlite_theme";

/** Reads the full pitch list from LocalStorage. Never throws. */
function loadPitches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("PitchLite: could not read saved pitches, resetting.", err);
    return [];
  }
}

/** Writes the full pitch list to LocalStorage. */
function savePitches(pitches) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pitches));
    return true;
  } catch (err) {
    console.error("PitchLite: could not save pitches.", err);
    showToast("Could not save — your browser storage may be full.", "error");
    return false;
  }
}

function addPitch(pitch) {
  const pitches = loadPitches();
  pitches.unshift(pitch);
  savePitches(pitches);
}

function updatePitch(updated) {
  const pitches = loadPitches();
  const idx = pitches.findIndex(p => p.id === updated.id);
  if (idx !== -1) {
    pitches[idx] = updated;
  } else {
    pitches.unshift(updated);
  }
  savePitches(pitches);
}

function deletePitchById(id) {
  const pitches = loadPitches().filter(p => p.id !== id);
  savePitches(pitches);
}

function getPitchById(id) {
  return loadPitches().find(p => p.id === id) || null;
}

/* ---------------------------------------------------------
   2. STEP CONFIGURATION
   --------------------------------------------------------- */
const STEPS = [
  {
    key: "problem",
    tag: "Problem",
    question: "What problem are you solving?",
    placeholder: "Describe the problem your idea addresses...",
    example: 'Example: "Splitting bills after a group dinner is slow and awkward."'
  },
  {
    key: "solution",
    tag: "Solution",
    question: "How does your solution solve this problem?",
    placeholder: "Explain how your idea solves the problem...",
    example: 'Example: "QuickSplit scans the receipt and splits costs instantly."'
  },
  {
    key: "audience",
    tag: "Target Audience",
    question: "Who will benefit from your solution?",
    placeholder: "Describe who this is built for...",
    example: 'Example: "Friends, roommates and small groups who split expenses often."'
  },
  {
    key: "usp",
    tag: "Unique Selling Proposition",
    question: "What makes your idea different?",
    placeholder: "Explain what sets your idea apart...",
    example: 'Example: "Unlike other apps, QuickSplit works offline and needs no sign-up."'
  },
  {
    key: "impact",
    tag: "Impact",
    question: "What value or impact does your solution create?",
    placeholder: "Describe the value or impact your idea creates...",
    example: 'Example: "Saves ten minutes per outing and avoids awkward money talk."'
  }
];

const PITCH_STYLES = ["Startup Pitch", "Product Pitch", "Competition Pitch"];

/* ---------------------------------------------------------
   3. APPLICATION STATE
   --------------------------------------------------------- */
let draft = createEmptyDraft();
let currentStepIndex = 0;
let editingId = null; // set when editing a saved pitch
let pendingDeleteId = null;
let viewModalPitchId = null;

function createEmptyDraft() {
  return {
    id: null,
    title: "",
    problem: "",
    solution: "",
    audience: "",
    usp: "",
    impact: "",
    pitchStyle: "Startup Pitch",
    generatedPitch: "",
    score: 0,
    createdAt: null,
    updatedAt: null
  };
}

/* ---------------------------------------------------------
   4. DOM SHORTCUTS
   --------------------------------------------------------- */
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* ---------------------------------------------------------
   5. NAVIGATION
   --------------------------------------------------------- */
function showView(name) {
  $$(".view").forEach(v => v.classList.remove("active"));
  const target = $("#view-" + name);
  if (target) target.classList.add("active");
  $$(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.nav === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleNav(navValue) {
  if (navValue === "builder-new") {
    startNewPitch();
    return;
  }
  if (navValue === "dashboard") { renderDashboard(); showView("dashboard"); return; }
  if (navValue === "mypitches") { renderMyPitches(); showView("mypitches"); return; }
  showView(navValue);
}

/* ---------------------------------------------------------
   6. BUILDER: START / LOAD
   --------------------------------------------------------- */
function startNewPitch() {
  draft = createEmptyDraft();
  editingId = null;
  currentStepIndex = 0;
  $("#ideaTitleInput").value = "";
  renderStep();
  updatePreview();
  showView("builder");
  setTimeout(() => $("#ideaTitleInput").focus(), 250);
}

function loadPitchIntoBuilder(id) {
  const pitch = getPitchById(id);
  if (!pitch) {
    showToast("That pitch could not be found.", "error");
    return;
  }
  draft = { ...pitch };
  editingId = pitch.id;
  currentStepIndex = 0;
  $("#ideaTitleInput").value = draft.title;
  renderStep();
  updatePreview();
  showView("builder");
}

/* ---------------------------------------------------------
   7. BUILDER: STEP RENDERING
   --------------------------------------------------------- */
function renderStep() {
  const step = STEPS[currentStepIndex];
  const isLastStep = currentStepIndex === STEPS.length - 1;

  $("#stepTag").textContent = step.tag;
  $("#stepQuestion").textContent = step.question;
  $("#stepExample").textContent = step.example;

  const textarea = $("#stepTextarea");
  textarea.placeholder = step.placeholder;
  textarea.value = draft[step.key] || "";
  textarea.classList.remove("invalid");
  $("#fieldError").classList.remove("show");
  updateCharCounter();

  $("#styleSelectRow").style.display = isLastStep ? "block" : "none";
  if (isLastStep) {
    $$(".style-chip").forEach(chip => {
      chip.classList.toggle("selected", chip.dataset.style === draft.pitchStyle);
    });
  }

  $("#prevStepBtn").disabled = currentStepIndex === 0;
  $("#nextStepBtn").innerHTML = isLastStep
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg> Generate Pitch'
    : "Next →";

  // progress bar
  const track = $("#progressTrack");
  track.innerHTML = "";
  STEPS.forEach((s, i) => {
    const seg = document.createElement("div");
    seg.className = "progress-seg" + (i <= currentStepIndex ? " done" : "");
    seg.innerHTML = '<div class="fill"></div>';
    track.appendChild(seg);
  });
  $("#progressLabel").textContent = `Step ${currentStepIndex + 1} of ${STEPS.length}`;

  // step dots
  const dots = $("#stepDots");
  dots.innerHTML = "";
  STEPS.forEach((s, i) => {
    const dot = document.createElement("div");
    dot.className = "step-dot" + (i === currentStepIndex ? " active" : "");
    dots.appendChild(dot);
  });

  textarea.focus();
}

function updateCharCounter() {
  const textarea = $("#stepTextarea");
  $("#charCounter").textContent = `${textarea.value.length} / 400`;
}

/* ---------------------------------------------------------
   8. BUILDER: VALIDATION + STEP NAV
   --------------------------------------------------------- */
function currentStepValue() {
  return $("#stepTextarea").value.trim();
}

function validateCurrentStep() {
  const value = currentStepValue();
  if (value.length === 0) {
    $("#stepTextarea").classList.add("invalid");
    $("#fieldError").classList.add("show");
    showToast("Please complete this section.", "error");
    return false;
  }
  $("#stepTextarea").classList.remove("invalid");
  $("#fieldError").classList.remove("show");
  return true;
}

function saveCurrentStepToDraft() {
  const step = STEPS[currentStepIndex];
  draft[step.key] = $("#stepTextarea").value.trim();
}

function goPrevStep() {
  saveCurrentStepToDraft();
  if (currentStepIndex === 0) return;
  currentStepIndex -= 1;
  renderStep();
}

function goNextStep() {
  if (!validateCurrentStep()) return;
  saveCurrentStepToDraft();

  const isLastStep = currentStepIndex === STEPS.length - 1;
  if (isLastStep) {
    if (!draft.title || draft.title.trim().length === 0) {
      $("#ideaTitleInput").focus();
      $("#ideaTitleInput").style.borderBottomColor = "var(--danger)";
      showToast("Give your idea a name before generating your pitch.", "error");
      return;
    }
    generateAndShowPitch();
    return;
  }
  currentStepIndex += 1;
  renderStep();
}

/* ---------------------------------------------------------
   9. LIVE PREVIEW
   --------------------------------------------------------- */
function updatePreview() {
  $("#previewTitle").textContent = draft.title.trim() || "Untitled Idea";
  setPreviewBlock("pvProblem", draft.problem);
  setPreviewBlock("pvSolution", draft.solution);
  setPreviewBlock("pvAudience", draft.audience);
  setPreviewBlock("pvUsp", draft.usp);
  setPreviewBlock("pvImpact", draft.impact);
}

function setPreviewBlock(id, value) {
  const el = $("#" + id);
  const text = (value || "").trim();
  if (text.length === 0) {
    el.textContent = "Your answer will appear here...";
    el.classList.add("placeholder");
  } else {
    el.textContent = text;
    el.classList.remove("placeholder");
  }
}

/* ---------------------------------------------------------
   10. PITCH GENERATION (template-based, no AI)
   --------------------------------------------------------- */
function cleanSentence(text) {
  let t = (text || "").trim().replace(/\s+/g, " ");
  t = t.replace(/[.!?]+$/, "");
  return t;
}

function lowerFirst(text) {
  if (!text) return text;
  if (text.length > 1 && text === text.toUpperCase()) return text; // keep acronyms as-is
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function buildPitchText(d) {
  const title = d.title.trim() || "This idea";
  const problem = lowerFirst(cleanSentence(d.problem));
  const solution = lowerFirst(cleanSentence(d.solution));
  const audience = lowerFirst(cleanSentence(d.audience));
  const usp = lowerFirst(cleanSentence(d.usp));
  const impact = lowerFirst(cleanSentence(d.impact));

  let text;
  if (d.pitchStyle === "Product Pitch") {
    text = `Meet ${title} — built to address ${problem}. ${title} works by ${solution}, designed specifically for ${audience}. What sets it apart is that ${usp}. The result: ${impact}.`;
  } else if (d.pitchStyle === "Competition Pitch") {
    text = `Our team built ${title} to tackle a real problem: ${problem}. Our approach is simple — ${solution} — tailored for ${audience}. What makes us stand out is that ${usp}. Given the chance, ${title} will deliver ${impact}.`;
  } else {
    // Startup Pitch (default)
    text = `${title} solves ${problem} by providing ${solution}. It is designed for ${audience}. Unlike existing alternatives, ${usp}. Our solution creates ${impact}.`;
  }
  return text;
}

/* ---------------------------------------------------------
   11. RULE-BASED PITCH SCORE
   --------------------------------------------------------- */
function wordCount(text) {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

function detailScore(text, maxPoints) {
  const words = wordCount(text);
  if (words === 0) return 0;
  if (words < 5) return Math.round(maxPoints * 0.25);
  if (words < 10) return Math.round(maxPoints * 0.55);
  if (words < 20) return Math.round(maxPoints * 0.8);
  return maxPoints;
}

function calculateScore(d) {
  let score = 0;

  // Title present (5 pts)
  if (d.title.trim().length > 0) score += 5;

  // Each of the 5 sections, up to 15 pts each = 75 pts
  score += detailScore(d.problem, 15);
  score += detailScore(d.solution, 15);
  score += detailScore(d.audience, 15);
  score += detailScore(d.usp, 15);
  score += detailScore(d.impact, 15);

  // USP distinctiveness bonus (up to 10 pts) — rewards a well-explained differentiator
  const uspWords = wordCount(d.usp);
  if (uspWords >= 12) score += 10;
  else if (uspWords >= 6) score += 5;

  // Overall completeness bonus (up to 10 pts) — rewards balanced detail across all fields
  const fields = [d.problem, d.solution, d.audience, d.usp, d.impact];
  const allDetailed = fields.every(f => wordCount(f) >= 8);
  if (allDetailed) score += 10;
  else if (fields.every(f => wordCount(f) >= 4)) score += 5;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function buildSuggestions(d, score) {
  const suggestions = [];

  if (wordCount(d.usp) < 10) {
    suggestions.push({ text: "Your USP could be more specific.", good: false });
  }
  if (wordCount(d.audience) < 6) {
    suggestions.push({ text: "Add more detail about your target audience.", good: false });
  }
  if (wordCount(d.problem) < 6) {
    suggestions.push({ text: "Try describing the problem more concretely.", good: false });
  }
  if (wordCount(d.impact) < 6) {
    suggestions.push({ text: "Quantify the impact of your idea, if you can.", good: false });
  }
  if (wordCount(d.solution) < 6) {
    suggestions.push({ text: "Explain your solution with a bit more detail.", good: false });
  }

  if (suggestions.length === 0) {
    suggestions.push({ text: "Great job — every section is clear and well-detailed!", good: true });
  } else if (score >= 75) {
    suggestions.unshift({ text: "Solid pitch overall — just a few small tweaks left.", good: true });
  }

  return suggestions.slice(0, 4);
}

/* ---------------------------------------------------------
   12. GENERATE + RENDER FINAL PITCH
   --------------------------------------------------------- */
function generateAndShowPitch() {
  draft.title = $("#ideaTitleInput").value.trim();
  draft.generatedPitch = buildPitchText(draft);
  draft.score = calculateScore(draft);
  renderFinalView();
  showView("final");
}

function renderFinalView() {
  $("#finalIdeaTitle").textContent = draft.title || "Untitled Idea";
  $("#finalStyleBadge").textContent = draft.pitchStyle;
  $("#finalPitchText").textContent = draft.generatedPitch;

  const score = draft.score;
  $("#scoreNum").textContent = score;
  const circumference = 2 * Math.PI * 60;
  const offset = circumference * (1 - score / 100);
  const ring = $("#scoreRingFill");
  ring.style.strokeDasharray = `${circumference}`;
  ring.style.strokeDashoffset = `${circumference}`;
  requestAnimationFrame(() => {
    ring.style.strokeDashoffset = `${offset}`;
  });

  const suggestions = buildSuggestions(draft, score);
  const list = $("#scoreSuggestions");
  list.innerHTML = "";
  suggestions.forEach(s => {
    const row = document.createElement("div");
    row.className = "suggestion-item" + (s.good ? " good" : "");
    row.innerHTML = s.good
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>';
    const span = document.createElement("span");
    span.textContent = s.text;
    row.appendChild(span);
    list.appendChild(row);
  });
}

/* ---------------------------------------------------------
   13. SAVE / COPY / EDIT FROM FINAL PAGE
   --------------------------------------------------------- */
function savePitchFromFinal() {
  const now = new Date().toISOString();
  if (editingId) {
    draft.id = editingId;
    draft.updatedAt = now;
    if (!draft.createdAt) draft.createdAt = now;
    updatePitch(draft);
  } else {
    draft.id = "pitch_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    draft.createdAt = now;
    draft.updatedAt = now;
    addPitch(draft);
    editingId = draft.id;
  }
  showToast("Pitch saved successfully!", "success");
  renderMyPitches();
  renderDashboard();
}

async function copyPitchToClipboard() {
  try {
    await navigator.clipboard.writeText(draft.generatedPitch);
    showToast("Pitch copied to clipboard!", "success");
  } catch (err) {
    // Fallback for environments without Clipboard API access
    try {
      const temp = document.createElement("textarea");
      temp.value = draft.generatedPitch;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      showToast("Pitch copied to clipboard!", "success");
    } catch (e2) {
      showToast("Could not copy — please copy manually.", "error");
    }
  }
}

/* ---------------------------------------------------------
   14. TIMER
   --------------------------------------------------------- */
const TIMER_TOTAL = 60;
let timerRemaining = TIMER_TOTAL;
let timerInterval = null;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * 115;

function resetTimerRing() {
  const ring = $("#timerRingFill");
  ring.style.strokeDasharray = `${TIMER_CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = "0";
}

function updateTimerDisplay() {
  const mins = Math.floor(timerRemaining / 60).toString().padStart(2, "0");
  const secs = (timerRemaining % 60).toString().padStart(2, "0");
  $("#timerTime").textContent = `${mins}:${secs}`;
  const offset = TIMER_CIRCUMFERENCE * (1 - timerRemaining / TIMER_TOTAL);
  $("#timerRingFill").style.strokeDashoffset = `${offset}`;
}

function openTimerView() {
  $("#timerIdeaTitle").textContent = draft.title || "Your One-Minute Pitch";
  resetTimerState();
  showView("timer");
}

function resetTimerState() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = TIMER_TOTAL;
  updateTimerDisplay();
  resetTimerRing();
  $("#timerStatus").textContent = "Ready";
  $("#timerRingWrap").classList.remove("done");
  $("#timerStartBtn").style.display = "inline-flex";
  $("#timerPauseBtn").style.display = "none";
  $("#timerResumeBtn").style.display = "none";
  $("#timerDoneMsg").style.display = "none";
  $("#timerControls").style.display = "flex";
}

function startTimer() {
  $("#timerStatus").textContent = "Speaking...";
  $("#timerStartBtn").style.display = "none";
  $("#timerPauseBtn").style.display = "inline-flex";
  $("#timerResumeBtn").style.display = "none";
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    if (timerRemaining <= 0) {
      timerRemaining = 0;
      updateTimerDisplay();
      finishTimer(true);
      return;
    }
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  $("#timerStatus").textContent = "Paused";
  $("#timerPauseBtn").style.display = "none";
  $("#timerResumeBtn").style.display = "inline-flex";
}

function resumeTimer() {
  startTimer();
}

function finishTimer(naturalEnd) {
  clearInterval(timerInterval);
  timerInterval = null;
  $("#timerStatus").textContent = "Finished";
  $("#timerRingWrap").classList.add("done");
  $("#timerControls").style.display = "none";
  $("#timerDoneMsg").style.display = "block";
  if (!naturalEnd) {
    timerRemaining = 0;
    updateTimerDisplay();
  }
}

/* ---------------------------------------------------------
   15. RENDERING PITCH CARDS (dashboard + my pitches)
   --------------------------------------------------------- */
function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function createPitchCard(pitch) {
  const card = document.createElement("div");
  card.className = "pitch-card";
  card.innerHTML = `
    <div class="pitch-card-top">
      <h3>${escapeHTML(pitch.title || "Untitled Idea")}</h3>
      <div class="pitch-score-chip">${pitch.score}</div>
    </div>
    <div class="meta">
      <span class="badge">${escapeHTML(pitch.pitchStyle || "Startup Pitch")}</span>
      <span class="date">${formatDate(pitch.updatedAt)}</span>
    </div>
    <p class="snippet">${escapeHTML(pitch.generatedPitch || "")}</p>
    <div class="pitch-card-actions">
      <button class="btn btn-secondary btn-sm" data-action="view" data-id="${pitch.id}">View</button>
      <button class="btn btn-ghost btn-sm" data-action="edit" data-id="${pitch.id}">Edit</button>
      <button class="btn btn-danger btn-sm" data-action="delete" data-id="${pitch.id}">Delete</button>
    </div>
  `;
  return card;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderDashboard() {
  const pitches = loadPitches().slice(0, 3);
  const grid = $("#recentPitchGrid");
  grid.innerHTML = "";
  pitches.forEach(p => grid.appendChild(createPitchCard(p)));
  $("#dashboardEmpty").style.display = pitches.length === 0 ? "block" : "none";
  grid.style.display = pitches.length === 0 ? "none" : "grid";
}

function renderMyPitches() {
  const pitches = loadPitches();
  const grid = $("#myPitchGrid");
  grid.innerHTML = "";
  pitches.forEach(p => grid.appendChild(createPitchCard(p)));
  $("#myPitchesEmpty").style.display = pitches.length === 0 ? "block" : "none";
  grid.style.display = pitches.length === 0 ? "none" : "grid";
}

function handleCardAction(action, id) {
  if (action === "view") openViewModal(id);
  if (action === "edit") loadPitchIntoBuilder(id);
  if (action === "delete") openDeleteModal(id);
}

/* ---------------------------------------------------------
   16. MODALS
   --------------------------------------------------------- */
function openDeleteModal(id) {
  pendingDeleteId = id;
  $("#deleteModal").classList.add("active");
}
function closeDeleteModal() {
  pendingDeleteId = null;
  $("#deleteModal").classList.remove("active");
}
function confirmDelete() {
  if (!pendingDeleteId) return;
  deletePitchById(pendingDeleteId);
  showToast("Pitch deleted.", "info");
  closeDeleteModal();
  renderDashboard();
  renderMyPitches();
}

function openViewModal(id) {
  const pitch = getPitchById(id);
  if (!pitch) return;
  viewModalPitchId = id;
  $("#viewModalTitle").textContent = pitch.title || "Untitled Idea";
  $("#viewModalBody").textContent = pitch.generatedPitch || "";
  $("#viewModal").classList.add("active");
}
function closeViewModal() {
  viewModalPitchId = null;
  $("#viewModal").classList.remove("active");
}

/* ---------------------------------------------------------
   17. TOASTS
   --------------------------------------------------------- */
function showToast(message, type = "info") {
  const stack = $("#toastStack");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="dot"></span><span>${escapeHTML(message)}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("leaving");
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

/* ---------------------------------------------------------
   18. THEME
   --------------------------------------------------------- */
function applyTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  $("#themeIconSun").style.display = theme === "dark" ? "block" : "none";
  $("#themeIconMoon").style.display = theme === "dark" ? "none" : "block";
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
}

function initTheme() {
  let theme = "light";
  try {
    theme = localStorage.getItem(THEME_KEY) || "light";
  } catch (e) { /* ignore */ }
  applyTheme(theme);
}

function toggleTheme() {
  const current = document.body.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
}

/* ---------------------------------------------------------
   19. EVENT WIRING + INIT
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderDashboard();
  renderMyPitches();
  renderStep();

  // Nav links / buttons with data-nav
  document.body.addEventListener("click", e => {
    const navEl = e.target.closest("[data-nav]");
    if (navEl) {
      e.preventDefault();
      handleNav(navEl.dataset.nav);
    }
  });

  $("#themeToggle").addEventListener("click", toggleTheme);

  // Idea title live updates
  $("#ideaTitleInput").addEventListener("input", e => {
    draft.title = e.target.value;
    e.target.style.borderBottomColor = "";
    updatePreview();
  });

  // Step textarea live updates
  $("#stepTextarea").addEventListener("input", () => {
    updateCharCounter();
    const step = STEPS[currentStepIndex];
    draft[step.key] = $("#stepTextarea").value;
    $("#stepTextarea").classList.remove("invalid");
    $("#fieldError").classList.remove("show");
    updatePreview();
  });

  $("#prevStepBtn").addEventListener("click", goPrevStep);
  $("#nextStepBtn").addEventListener("click", goNextStep);

  // Style chips
  $("#styleSelectRow").addEventListener("click", e => {
    const chip = e.target.closest(".style-chip");
    if (!chip) return;
    draft.pitchStyle = chip.dataset.style;
    $$(".style-chip").forEach(c => c.classList.toggle("selected", c === chip));
  });

  // Final page actions
  $("#savePitchBtn").addEventListener("click", savePitchFromFinal);
  $("#copyPitchBtn").addEventListener("click", copyPitchToClipboard);
  $("#editPitchBtn").addEventListener("click", () => {
    currentStepIndex = 0;
    renderStep();
    updatePreview();
    showView("builder");
  });
  $("#startTimerBtn").addEventListener("click", openTimerView);

  // Timer controls
  $("#timerStartBtn").addEventListener("click", startTimer);
  $("#timerPauseBtn").addEventListener("click", pauseTimer);
  $("#timerResumeBtn").addEventListener("click", resumeTimer);
  $("#timerResetBtn").addEventListener("click", resetTimerState);
  $("#timerFinishBtn").addEventListener("click", () => finishTimer(false));
  $("#backToFinalBtn").addEventListener("click", () => { renderFinalView(); showView("final"); });

  // Pitch card actions (event delegation for dashboard + my pitches grids)
  ["#recentPitchGrid", "#myPitchGrid"].forEach(sel => {
    $(sel).addEventListener("click", e => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      handleCardAction(btn.dataset.action, btn.dataset.id);
    });
  });

  // Modals
  $("#cancelDeleteBtn").addEventListener("click", closeDeleteModal);
  $("#confirmDeleteBtn").addEventListener("click", confirmDelete);
  $("#deleteModal").addEventListener("click", e => { if (e.target.id === "deleteModal") closeDeleteModal(); });

  $("#closeViewModalBtn").addEventListener("click", closeViewModal);
  $("#viewModal").addEventListener("click", e => { if (e.target.id === "viewModal") closeViewModal(); });
  $("#viewModalEditBtn").addEventListener("click", () => {
    if (viewModalPitchId) loadPitchIntoBuilder(viewModalPitchId);
    closeViewModal();
  });

  // Keyboard: Escape closes modals
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeDeleteModal();
      closeViewModal();
    }
  });
});
