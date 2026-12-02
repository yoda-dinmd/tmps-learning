/* ==========================================================================
   TMPS Design Patterns Quiz — Application Logic
   ========================================================================== */

(function () {
  "use strict";

  const ALL_QUESTIONS = window.TMPS_QUESTIONS || [];
  const STORAGE_KEY = "tmps_quiz_progress_v1";
  const THEME_KEY = "tmps_quiz_theme";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];

  const CATEGORY_META = {
    creational: { label: "Lab 1 · Creational", cls: "badge-creational" },
    structural: { label: "Lab 2 · Structural", cls: "badge-structural" },
    behavioral: { label: "Lab 3 · Behavioral", cls: "badge-behavioral" },
    comparisons: { label: "Exam Traps & Comparisons", cls: "badge-comparisons" }
  };

  // ---------- Persistent Progress ----------
  let progress = loadProgress();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { mastered: [], missed: [] };
      const parsed = JSON.parse(raw);
      return {
        mastered: Array.isArray(parsed.mastered) ? parsed.mastered : [],
        missed: Array.isArray(parsed.missed) ? parsed.missed : []
      };
    } catch {
      return { mastered: [], missed: [] };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function recordOutcome(questionId, isPerfect) {
    const mastered = new Set(progress.mastered);
    const missed = new Set(progress.missed);
    if (isPerfect) {
      mastered.add(questionId);
      missed.delete(questionId);
    } else {
      missed.add(questionId);
      mastered.delete(questionId);
    }
    progress = { mastered: [...mastered], missed: [...missed] };
    saveProgress();
  }

  // ---------- Config & Session State ----------
  const config = {
    category: "all",
    type: "all",
    count: "20",
    mode: "study",
    shuffleQuestions: true,
    shuffleOptions: true
  };

  let session = null;
  let timerHandle = null;

  // ---------- DOM Elements ----------
  const el = {
    homeScreen: document.getElementById("homeScreen"),
    quizScreen: document.getElementById("quizScreen"),
    resultsScreen: document.getElementById("resultsScreen"),
    brandHome: document.getElementById("brandHome"),
    themeToggle: document.getElementById("themeToggle"),
    themeIcon: document.getElementById("themeIcon"),

    statTotal: document.getElementById("statTotal"),
    statMastered: document.getElementById("statMastered"),
    statMissed: document.getElementById("statMissed"),

    categoryChips: document.getElementById("categoryChips"),
    typeChips: document.getElementById("typeChips"),
    countChips: document.getElementById("countChips"),
    modeChips: document.getElementById("modeChips"),
    shuffleQuestions: document.getElementById("shuffleQuestions"),
    shuffleOptions: document.getElementById("shuffleOptions"),

    matchingCount: document.getElementById("matchingCount"),
    practiceMissedBtn: document.getElementById("practiceMissedBtn"),
    missedBtnCount: document.getElementById("missedBtnCount"),
    resetProgressBtn: document.getElementById("resetProgressBtn"),
    startQuizBtn: document.getElementById("startQuizBtn"),

    quitQuizBtn: document.getElementById("quitQuizBtn"),
    hudProgress: document.getElementById("hudProgress"),
    hudScore: document.getElementById("hudScore"),
    hudStreak: document.getElementById("hudStreak"),
    hudTimer: document.getElementById("hudTimer"),
    progressFill: document.getElementById("progressFill"),

    qCategoryBadge: document.getElementById("qCategoryBadge"),
    qTypeBadge: document.getElementById("qTypeBadge"),
    qCodeBadge: document.getElementById("qCodeBadge"),
    qUmlBadge: document.getElementById("qUmlBadge"),
    qPatternTag: document.getElementById("qPatternTag"),
    qPrompt: document.getElementById("qPrompt"),
    qCodeWrapper: document.getElementById("qCodeWrapper"),
    qCode: document.getElementById("qCode"),
    qUmlWrapper: document.getElementById("qUmlWrapper"),
    qUmlCanvas: document.getElementById("qUmlCanvas"),
    selectionHint: document.getElementById("selectionHint"),
    optionsList: document.getElementById("optionsList"),
    feedbackBox: document.getElementById("feedbackBox"),
    feedbackHeader: document.getElementById("feedbackHeader"),
    feedbackExplanation: document.getElementById("feedbackExplanation"),
    actionBtn: document.getElementById("actionBtn"),

    scoreRing: document.getElementById("scoreRing"),
    resPercent: document.getElementById("resPercent"),
    resFraction: document.getElementById("resFraction"),
    resModeLabel: document.getElementById("resModeLabel"),
    resHeadline: document.getElementById("resHeadline"),
    resSubtext: document.getElementById("resSubtext"),
    resTime: document.getElementById("resTime"),
    resStreak: document.getElementById("resStreak"),
    retryMissedSessionBtn: document.getElementById("retryMissedSessionBtn"),
    newQuizBtn: document.getElementById("newQuizBtn"),
    breakdownGrid: document.getElementById("breakdownGrid"),
    reviewFilterChips: document.getElementById("reviewFilterChips"),
    reviewList: document.getElementById("reviewList")
  };

  // ---------- Safe Formatting & Syntax Highlighting ----------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    // Supports `inline code` and **bold** safely after HTML-escaping
    const escaped = escapeHtml(text);
    return escaped
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  const CODE_KEYWORDS = new Set([
    "public", "private", "protected", "class", "interface", "abstract", "extends",
    "implements", "static", "final", "volatile", "synchronized", "new", "return",
    "if", "else", "for", "while", "void", "boolean", "int", "double", "this",
    "super", "null", "true", "false", "throw", "try", "catch", "switch", "case"
  ]);

  function highlightCode(source) {
    // Single-pass tokenizer: comments, strings, identifiers/types/keywords, numbers
    const tokenRegex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(source)) !== null) {
      out += escapeHtml(source.slice(lastIndex, match.index));
      const tok = match[0];

      if (tok.startsWith("//") || tok.startsWith("/*")) {
        out += `<span class="tok-com">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith('"')) {
        out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else if (CODE_KEYWORDS.has(tok)) {
        out += `<span class="tok-kw">${escapeHtml(tok)}</span>`;
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(tok)) {
        out += `<span class="tok-type">${escapeHtml(tok)}</span>`;
      } else {
        out += escapeHtml(tok);
      }

      lastIndex = tokenRegex.lastIndex;
    }

    out += escapeHtml(source.slice(lastIndex));
    return out;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  // ---------- Theme Handling ----------
  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(THEME_KEY) || "dark";
    } catch {
      saved = "dark";
    }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    el.themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }

  // ---------- Home Screen ----------
  function getFilteredQuestions() {
    return ALL_QUESTIONS.filter((q) => {
      if (config.category === "code") {
        if (!q.code) return false;
      } else if (config.category === "diagrams") {
        if (!q.diagram) return false;
      } else if (config.category !== "all" && q.category !== config.category) {
        return false;
      }

      if (config.type !== "all" && q.type !== config.type) {
        return false;
      }
      return true;
    });
  }

  function renderHome() {
    stopTimer();
    el.homeScreen.classList.remove("hidden");
    el.quizScreen.classList.add("hidden");
    el.resultsScreen.classList.add("hidden");

    el.statTotal.textContent = ALL_QUESTIONS.length;
    el.statMastered.textContent = progress.mastered.length;
    el.statMissed.textContent = progress.missed.length;

    const matching = getFilteredQuestions();
    const effectiveCount =
      config.count === "all"
        ? matching.length
        : Math.min(Number(config.count), matching.length);

    el.matchingCount.textContent =
      matching.length === 0
        ? "No questions match these filters"
        : `${matching.length} available · starting with ${effectiveCount} question${effectiveCount === 1 ? "" : "s"}`;

    el.startQuizBtn.disabled = matching.length === 0;

    if (progress.missed.length > 0) {
      el.practiceMissedBtn.classList.remove("hidden");
      el.missedBtnCount.textContent = progress.missed.length;
    } else {
      el.practiceMissedBtn.classList.add("hidden");
    }
  }

  function bindChipGroup(container, key) {
    container.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      container.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      config[key] = chip.dataset.value;
      renderHome();
    });
  }

  // ---------- Starting a Session ----------
  function prepareQuestion(rawQ, doShuffleOptions) {
    const indexed = rawQ.options.map((text, idx) => ({
      text,
      isCorrect: rawQ.correct.includes(idx)
    }));
    const arranged = doShuffleOptions ? shuffleArray(indexed) : indexed;
    const correctIndices = arranged
      .map((item, idx) => (item.isCorrect ? idx : -1))
      .filter((idx) => idx !== -1);

    return {
      ...rawQ,
      options: arranged.map((item) => item.text),
      correct: correctIndices
    };
  }

  function startSession(questionSubset, modeOverride) {
    let pool = questionSubset.slice();
    if (config.shuffleQuestions) {
      pool = shuffleArray(pool);
    }

    const questions = pool.map((q) => prepareQuestion(q, config.shuffleOptions));
    const mode = modeOverride || config.mode;

    session = {
      mode,
      questions,
      currentIndex: 0,
      selected: new Set(),
      revealed: false,
      answers: [], // { question, selected: number[], status: 'correct'|'partial'|'wrong' }
      score: 0,
      streak: 0,
      bestStreak: 0,
      elapsedSec: 0
    };

    el.homeScreen.classList.add("hidden");
    el.resultsScreen.classList.add("hidden");
    el.quizScreen.classList.remove("hidden");

    startTimer();
    renderCurrentQuestion();
  }

  function startTimer() {
    stopTimer();
    el.hudTimer.textContent = "00:00";
    timerHandle = setInterval(() => {
      if (!session) return;
      session.elapsedSec += 1;
      el.hudTimer.textContent = formatTime(session.elapsedSec);
    }, 1000);
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  // ---------- Rendering Active Question ----------
  function renderCurrentQuestion() {
    const q = session.questions[session.currentIndex];
    const total = session.questions.length;
    const isDouble = q.type === "double";

    session.selected = new Set();
    session.revealed = false;

    // HUD
    el.hudProgress.textContent = `${session.currentIndex + 1} / ${total}`;
    if (session.mode === "study") {
      el.hudScore.classList.remove("hidden");
      el.hudScore.textContent = `Score: ${session.score}`;
      if (session.streak >= 2) {
        el.hudStreak.classList.remove("hidden");
        el.hudStreak.textContent = `🔥 ${session.streak}`;
      } else {
        el.hudStreak.classList.add("hidden");
      }
    } else {
      el.hudScore.classList.add("hidden");
      el.hudStreak.classList.add("hidden");
    }

    const pct = (session.currentIndex / total) * 100;
    el.progressFill.style.width = `${pct}%`;

    // Badges
    const catInfo = CATEGORY_META[q.category] || { label: q.category, cls: "" };
    el.qCategoryBadge.textContent = catInfo.label;
    el.qCategoryBadge.className = `badge ${catInfo.cls}`;

    el.qTypeBadge.textContent = isDouble ? "Double Choice · Select 2" : "Single Choice";
    el.qTypeBadge.className = `badge ${isDouble ? "badge-double" : "badge-type"}`;

    el.qCodeBadge.classList.toggle("hidden", !q.code);
    el.qUmlBadge.classList.toggle("hidden", !q.diagram);
    el.qPatternTag.classList.add("hidden");
    el.qPatternTag.textContent = q.pattern;

    // Prompt, Code & UML Diagram
    el.qPrompt.innerHTML = formatInline(q.prompt);
    if (q.code) {
      el.qCodeWrapper.classList.remove("hidden");
      el.qCode.innerHTML = highlightCode(q.code);
    } else {
      el.qCodeWrapper.classList.add("hidden");
      el.qCode.textContent = "";
    }

    if (q.diagram && typeof window.renderUmlDiagram === "function") {
      el.qUmlWrapper.classList.remove("hidden");
      el.qUmlCanvas.innerHTML = window.renderUmlDiagram(q.diagram);
    } else {
      el.qUmlWrapper.classList.add("hidden");
      el.qUmlCanvas.innerHTML = "";
    }

    el.selectionHint.textContent = isDouble
      ? "Choose exactly 2 answers below."
      : "Choose 1 best answer below.";

    // Options
    el.optionsList.innerHTML = "";
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-btn${isDouble ? " multi" : ""}`;
      btn.dataset.index = String(idx);
      btn.innerHTML = `
        <span class="option-marker">${LETTERS[idx]}</span>
        <span class="option-text">${formatInline(optText)}</span>
        <span class="option-status"></span>
      `;
      btn.addEventListener("click", () => toggleOption(idx));
      el.optionsList.appendChild(btn);
    });

    // Reset Feedback & Action Button
    el.feedbackBox.classList.add("hidden");
    el.feedbackBox.className = "feedback-box hidden";
    updateActionButton();
  }

  function toggleOption(index) {
    if (!session || session.revealed) return;
    const q = session.questions[session.currentIndex];

    if (q.type === "single") {
      session.selected.clear();
      session.selected.add(index);
    } else {
      if (session.selected.has(index)) {
        session.selected.delete(index);
      } else {
        if (session.selected.size >= 2) {
          // Keep at most 2 selected: drop the oldest selection for fluid UX
          const first = session.selected.values().next().value;
          session.selected.delete(first);
        }
        session.selected.add(index);
      }
    }

    el.optionsList.querySelectorAll(".option-btn").forEach((btn) => {
      const idx = Number(btn.dataset.index);
      btn.classList.toggle("selected", session.selected.has(idx));
    });

    updateActionButton();
  }

  function updateActionButton() {
    const q = session.questions[session.currentIndex];
    const needed = q.type === "double" ? 2 : 1;
    const isLast = session.currentIndex === session.questions.length - 1;

    if (session.mode === "study") {
      if (!session.revealed) {
        el.actionBtn.textContent = "Check Answer";
        el.actionBtn.disabled = session.selected.size !== needed;
      } else {
        el.actionBtn.textContent = isLast ? "See Final Results →" : "Next Question →";
        el.actionBtn.disabled = false;
      }
    } else {
      el.actionBtn.textContent = isLast ? "Finish & Grade Exam →" : "Next Question →";
      el.actionBtn.disabled = session.selected.size !== needed;
    }
  }

  function evaluateSelection(q, selectedArr) {
    const correctSet = new Set(q.correct);
    const chosenSet = new Set(selectedArr);
    let hits = 0;
    for (const c of chosenSet) {
      if (correctSet.has(c)) hits += 1;
    }
    if (hits === correctSet.size && chosenSet.size === correctSet.size) {
      return "correct";
    }
    if (hits > 0 && q.type === "double") {
      return "partial";
    }
    return "wrong";
  }

  function commitCurrentAnswer() {
    const q = session.questions[session.currentIndex];
    const selectedArr = [...session.selected].sort((a, b) => a - b);
    const status = evaluateSelection(q, selectedArr);
    const isPerfect = status === "correct";

    session.answers.push({ question: q, selected: selectedArr, status });

    if (isPerfect) {
      session.score += 1;
      session.streak += 1;
      if (session.streak > session.bestStreak) {
        session.bestStreak = session.streak;
      }
    } else {
      session.streak = 0;
    }

    recordOutcome(q.id, isPerfect);
    return status;
  }

  function handleActionClick() {
    if (!session) return;
    const q = session.questions[session.currentIndex];
    const needed = q.type === "double" ? 2 : 1;

    if (session.mode === "study") {
      if (!session.revealed) {
        if (session.selected.size !== needed) return;
        const status = commitCurrentAnswer();
        revealStudyFeedback(q, status);
        return;
      }
      advanceOrFinish();
    } else {
      if (session.selected.size !== needed) return;
      commitCurrentAnswer();
      advanceOrFinish();
    }
  }

  function revealStudyFeedback(q, status) {
    session.revealed = true;
    const correctSet = new Set(q.correct);

    el.qPatternTag.classList.remove("hidden");
    el.hudScore.textContent = `Score: ${session.score}`;
    if (session.streak >= 2) {
      el.hudStreak.classList.remove("hidden");
      el.hudStreak.textContent = `🔥 ${session.streak}`;
    } else {
      el.hudStreak.classList.add("hidden");
    }

    el.optionsList.querySelectorAll(".option-btn").forEach((btn) => {
      const idx = Number(btn.dataset.index);
      const isPicked = session.selected.has(idx);
      const isRight = correctSet.has(idx);
      const statusEl = btn.querySelector(".option-status");

      btn.disabled = true;
      btn.classList.remove("selected");

      if (isRight && isPicked) {
        btn.classList.add("correct");
        statusEl.textContent = "✓ Correct";
      } else if (isRight && !isPicked) {
        btn.classList.add("missed");
        statusEl.textContent = "← Missed";
      } else if (!isRight && isPicked) {
        btn.classList.add("wrong");
        statusEl.textContent = "✗ Wrong";
      }
    });

    el.feedbackBox.classList.remove("hidden");
    if (status === "correct") {
      el.feedbackBox.className = "feedback-box is-correct";
      el.feedbackHeader.textContent = `✓ Spot on! (${q.pattern})`;
    } else if (status === "partial") {
      el.feedbackBox.className = "feedback-box is-partial";
      el.feedbackHeader.textContent = `◐ Partial — 1 of 2 correct (${q.pattern})`;
    } else {
      el.feedbackBox.className = "feedback-box is-wrong";
      el.feedbackHeader.textContent = `✗ Not quite (${q.pattern})`;
    }

    el.feedbackExplanation.innerHTML = formatInline(q.explanation);
    updateActionButton();
  }

  function advanceOrFinish() {
    if (session.currentIndex < session.questions.length - 1) {
      session.currentIndex += 1;
      renderCurrentQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      finishSession();
    }
  }

  // ---------- Results & Review ----------
  function finishSession() {
    stopTimer();
    el.progressFill.style.width = "100%";
    el.quizScreen.classList.add("hidden");
    el.resultsScreen.classList.remove("hidden");

    const total = session.answers.length;
    const score = session.score;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;

    el.resPercent.textContent = `${pct}%`;
    el.resFraction.textContent = `${score} / ${total}`;
    el.resTime.textContent = formatTime(session.elapsedSec);
    el.resStreak.textContent = String(session.bestStreak);
    el.resModeLabel.textContent =
      session.mode === "exam" ? "Exam Mode Graded" : "Study Session Complete";

    const deg = Math.round((pct / 100) * 360);
    const ringColor =
      pct >= 80 ? "var(--success)" : pct >= 60 ? "var(--warning)" : "var(--danger)";
    el.scoreRing.style.background = `conic-gradient(${ringColor} ${deg}deg, var(--border) ${deg}deg)`;

    if (pct >= 90) {
      el.resHeadline.textContent = "Exam Ready — Professor Approved!";
      el.resSubtext.textContent = "You have a razor-sharp grasp of GoF design patterns and their subtle distinctions.";
    } else if (pct >= 75) {
      el.resHeadline.textContent = "Strong Performance!";
      el.resSubtext.textContent = "You know the core patterns well. Drill your missed questions once more to lock in 100%.";
    } else if (pct >= 50) {
      el.resHeadline.textContent = "Getting There — Review Weak Spots";
      el.resSubtext.textContent = "Check the lab breakdown below, skim the README comparison table, and retry what you missed.";
    } else {
      el.resHeadline.textContent = "Warm-Up Round Complete";
      el.resSubtext.textContent = "Read the Professor's explanations below and spend 10 minutes with the README before another run!";
    }

    const missedAnswers = session.answers.filter((a) => a.status !== "correct");
    if (missedAnswers.length > 0) {
      el.retryMissedSessionBtn.classList.remove("hidden");
      el.retryMissedSessionBtn.textContent = `Retry Missed (${missedAnswers.length})`;
    } else {
      el.retryMissedSessionBtn.classList.add("hidden");
    }

    renderBreakdown();
    // Reset review filter to "all"
    el.reviewFilterChips.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.filter === "all");
    });
    renderReviewList("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderBreakdown() {
    const stats = {};
    for (const ans of session.answers) {
      const cat = ans.question.category;
      if (!stats[cat]) stats[cat] = { total: 0, correct: 0 };
      stats[cat].total += 1;
      if (ans.status === "correct") stats[cat].correct += 1;
    }

    el.breakdownGrid.innerHTML = "";
    Object.keys(CATEGORY_META).forEach((catKey) => {
      const data = stats[catKey];
      if (!data) return;
      const pct = Math.round((data.correct / data.total) * 100);
      const item = document.createElement("div");
      item.className = "breakdown-item";
      item.innerHTML = `
        <div class="breakdown-top">
          <span>${CATEGORY_META[catKey].label}</span>
          <span>${data.correct}/${data.total} (${pct}%)</span>
        </div>
        <div class="breakdown-bar">
          <div class="breakdown-fill" style="width:${pct}%"></div>
        </div>
      `;
      el.breakdownGrid.appendChild(item);
    });
  }

  function renderReviewList(filter) {
    el.reviewList.innerHTML = "";
    const filtered = session.answers.filter((a) => {
      if (filter === "wrong") return a.status !== "correct";
      if (filter === "correct") return a.status === "correct";
      return true;
    });

    if (filtered.length === 0) {
      el.reviewList.innerHTML = `<div class="card review-item"><p class="subtitle">No questions in this filter.</p></div>`;
      return;
    }

    filtered.forEach((entry, i) => {
      const { question: q, selected, status } = entry;
      const catInfo = CATEGORY_META[q.category] || { label: q.category, cls: "" };
      const statusLabel =
        status === "correct"
          ? "✓ Correct"
          : status === "partial"
          ? "◐ Partial (1/2)"
          : "✗ Incorrect";

      const div = document.createElement("article");
      div.className = `card review-item rev-${status}`;

      const optionsHtml = q.options
        .map((text, idx) => {
          const isRight = q.correct.includes(idx);
          const isPicked = selected.includes(idx);
          let cls = "rev-opt";
          let tag = "";
          if (isRight) {
            cls += " is-right";
            tag = isPicked ? " ✓ Your choice" : " ✓ Correct answer";
          } else if (isPicked) {
            cls += " is-bad-pick";
            tag = " ✗ Your choice";
          }
          return `<div class="${cls}"><strong>${LETTERS[idx]}.</strong> ${formatInline(text)}${tag ? ` <em>(${tag.trim()})</em>` : ""}</div>`;
        })
        .join("");

      const codeHtml = q.code
        ? `<div class="code-wrapper"><pre><code>${highlightCode(q.code)}</code></pre></div>`
        : "";

      const umlHtml =
        q.diagram && typeof window.renderUmlDiagram === "function"
          ? `<div class="uml-wrapper"><div class="uml-canvas">${window.renderUmlDiagram(q.diagram)}</div></div>`
          : "";

      div.innerHTML = `
        <div class="q-meta">
          <span class="badge ${catInfo.cls}">${catInfo.label}</span>
          <span class="badge ${q.type === "double" ? "badge-double" : "badge-type"}">${q.type === "double" ? "Double Choice" : "Single Choice"}</span>
          ${q.diagram ? `<span class="badge badge-uml">UML Diagram</span>` : ""}
          <span class="q-pattern-tag">${escapeHtml(q.pattern)} · ${statusLabel}</span>
        </div>
        <div class="q-prompt" style="font-size:1rem;">${i + 1}. ${formatInline(q.prompt)}</div>
        ${codeHtml}
        ${umlHtml}
        <div class="review-options">${optionsHtml}</div>
        <div class="feedback-text"><strong>Professor's Note:</strong> ${formatInline(q.explanation)}</div>
      `;

      el.reviewList.appendChild(div);
    });
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    el.themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });

    el.brandHome.addEventListener("click", renderHome);
    el.brandHome.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        renderHome();
      }
    });

    bindChipGroup(el.categoryChips, "category");
    bindChipGroup(el.typeChips, "type");
    bindChipGroup(el.countChips, "count");
    bindChipGroup(el.modeChips, "mode");

    el.shuffleQuestions.addEventListener("change", () => {
      config.shuffleQuestions = el.shuffleQuestions.checked;
    });
    el.shuffleOptions.addEventListener("change", () => {
      config.shuffleOptions = el.shuffleOptions.checked;
    });

    el.startQuizBtn.addEventListener("click", () => {
      const matching = getFilteredQuestions();
      if (matching.length === 0) return;
      let chosen = config.shuffleQuestions ? shuffleArray(matching) : matching.slice();
      if (config.count !== "all") {
        chosen = chosen.slice(0, Number(config.count));
      }
      startSession(chosen);
    });

    el.practiceMissedBtn.addEventListener("click", () => {
      const missedSet = new Set(progress.missed);
      const pool = ALL_QUESTIONS.filter((q) => missedSet.has(q.id));
      if (pool.length === 0) return;
      startSession(pool, "study");
    });

    el.resetProgressBtn.addEventListener("click", () => {
      if (confirm("Reset your mastered and missed question statistics?")) {
        progress = { mastered: [], missed: [] };
        saveProgress();
        renderHome();
      }
    });

    el.quitQuizBtn.addEventListener("click", renderHome);
    el.actionBtn.addEventListener("click", handleActionClick);

    el.retryMissedSessionBtn.addEventListener("click", () => {
      if (!session) return;
      const missedIds = new Set(
        session.answers.filter((a) => a.status !== "correct").map((a) => a.question.id)
      );
      const pool = ALL_QUESTIONS.filter((q) => missedIds.has(q.id));
      if (pool.length > 0) startSession(pool, "study");
    });

    el.newQuizBtn.addEventListener("click", renderHome);

    el.reviewFilterChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      el.reviewFilterChips.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderReviewList(chip.dataset.filter);
    });

    // Keyboard shortcuts during quiz
    document.addEventListener("keydown", (e) => {
      if (el.quizScreen.classList.contains("hidden") || !session) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

      const q = session.questions[session.currentIndex];
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= q.options.length) {
        e.preventDefault();
        toggleOption(num - 1);
        return;
      }

      const letterIdx = LETTERS.indexOf(e.key.toUpperCase());
      if (letterIdx !== -1 && letterIdx < q.options.length) {
        e.preventDefault();
        toggleOption(letterIdx);
        return;
      }

      if (e.key === "Enter" && !el.actionBtn.disabled) {
        e.preventDefault();
        handleActionClick();
      }
    });
  }

  // ---------- Boot ----------
  initTheme();
  bindEvents();
  renderHome();
})();
