
const QUIZ_CONFIG = {
  timePerQuestion: 20, // seconds
};

// =======================
//  STATE
// =======================
let quizState = {
  selectedCategory: null,
  selectedDifficulty: null,
  questions: [],
  currentIndex: 0,
  selectedAnswers: [],
  timeSpent: [],
  timerIntervalId: null,
  timerRemaining: QUIZ_CONFIG.timePerQuestion,
  elapsedThisQuestion: 0,
  charts: {
    timeChart: null,
    distributionChart: null,
  },
};

// =======================
//  DOM ELEMENTS
// =======================
const landingSection = document.getElementById("landingSection");
const landingError = document.getElementById("landingError");
const categorySelect = document.getElementById("categorySelect");
const difficultySelect = document.getElementById("difficultySelect");
const questionCountInput = document.getElementById("questionCountInput");
const startQuizBtn = document.getElementById("startQuizBtn");

const quizSection = document.getElementById("quizSection");
const questionTextEl = document.getElementById("questionText");
const questionProgressEl = document.getElementById("questionProgress");
const optionsContainer = document.getElementById("optionsContainer");
const timerDisplay = document.getElementById("timerDisplay");
const prevQuestionBtn = document.getElementById("prevQuestionBtn");
const nextQuestionBtn = document.getElementById("nextQuestionBtn");
const submitQuizBtn = document.getElementById("submitQuizBtn");

const resultSection = document.getElementById("resultSection");
const restartQuizBtn = document.getElementById("restartQuizBtn");
const goHomeBtn = document.getElementById("goHomeBtn");

const summaryTotalEl = document.getElementById("summaryTotal");
const summaryCorrectEl = document.getElementById("summaryCorrect");
const summaryIncorrectEl = document.getElementById("summaryIncorrect");
const summaryScoreEl = document.getElementById("summaryScore");
const resultTableBody = document.getElementById("resultTableBody");

// =======================
//  EVENT LISTENERS
// =======================
startQuizBtn.addEventListener("click", handleStartQuiz);
prevQuestionBtn.addEventListener("click", () =>
  goToQuestion(quizState.currentIndex - 1)
);
nextQuestionBtn.addEventListener("click", () =>
  goToQuestion(quizState.currentIndex + 1)
);
submitQuizBtn.addEventListener("click", finishQuiz);
restartQuizBtn.addEventListener("click", resetToLanding);
goHomeBtn.addEventListener("click", resetToLanding);

// =======================
//  START QUIZ
// =======================
function handleStartQuiz() {
  const category = categorySelect.value;
  const difficulty = difficultySelect.value;
  const count = parseInt(questionCountInput.value, 10);

  if (!category || !difficulty) {
    showLandingError("Please select category and difficulty.");
    return;
  }

  if (!count || count <= 0) {
    showLandingError("Please enter a valid number of questions.");
    return;
  }

  const filtered = QUESTION_BANK.filter(
    (q) => q.category === category && q.difficulty === difficulty
  );

  if (filtered.length === 0) {
    showLandingError("No questions found for selected options.");
    return;
  }

  // ✅ IMPORTANT: ensure enough questions exist
  if (filtered.length < count) {
    showLandingError(
      `Only ${filtered.length} questions available for this selection. Please choose a smaller number.`
    );
    return;
  }

  const selected = filtered.slice(0, count);

  quizState.selectedCategory = category;
  quizState.selectedDifficulty = difficulty;
  quizState.questions = selected;
  quizState.currentIndex = 0;
  quizState.selectedAnswers = Array(selected.length).fill(null);
  quizState.timeSpent = Array(selected.length).fill(0);

  // re-enable submit button for new quiz
  submitQuizBtn.disabled = false;

  landingError.classList.add("hidden");
  landingSection.classList.add("hidden");
  resultSection.classList.add("hidden");
  quizSection.classList.remove("hidden");

  loadQuestion(0);
}

function showLandingError(msg) {
  landingError.textContent = msg;
  landingError.classList.remove("hidden");
}

// =======================
//  LOAD QUESTION
// =======================
function loadQuestion(index) {
  const { questions, selectedAnswers } = quizState;
  if (index < 0 || index >= questions.length) return;

  quizState.currentIndex = index;

  const q = questions[index];

  questionProgressEl.textContent = `Question ${index + 1} of ${
    questions.length
  }`;
  questionTextEl.textContent = q.question;

  // Render options
  optionsContainer.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "w-full text-left px-3 py-2 rounded-xl border text-sm transition " +
      (selectedAnswers[index] === i
        ? "border-emerald-400 bg-emerald-900/40"
        : "border-slate-600 bg-slate-900/60 hover:bg-slate-800/80");
    btn.textContent = opt;
    btn.addEventListener("click", () => handleOptionSelect(i));
    optionsContainer.appendChild(btn);
  });

  prevQuestionBtn.disabled = index === 0;
  nextQuestionBtn.disabled = index === questions.length - 1;

  restartTimer();
}

// =======================
//  OPTION SELECT
// =======================
function handleOptionSelect(i) {
  quizState.selectedAnswers[quizState.currentIndex] = i;
  loadQuestion(quizState.currentIndex);
}

// =======================
//  TIMER
// =======================
function restartTimer() {
  stopTimer();
  quizState.timerRemaining = QUIZ_CONFIG.timePerQuestion;
  quizState.elapsedThisQuestion = 0;
  updateTimerDisplay();

  quizState.timerIntervalId = setInterval(() => {
    quizState.timerRemaining--;
    quizState.elapsedThisQuestion++;
    updateTimerDisplay();

    if (quizState.timerRemaining <= 0) {
      handleTimerEnd();
    }
  }, 1000);
}

function stopTimer() {
  if (quizState.timerIntervalId) {
    clearInterval(quizState.timerIntervalId);
    quizState.timerIntervalId = null;
  }
}

function updateTimerDisplay() {
  timerDisplay.textContent = quizState.timerRemaining
    .toString()
    .padStart(2, "0");
}

function handleTimerEnd() {
  trackTime();
  if (quizState.currentIndex < quizState.questions.length - 1) {
    loadQuestion(quizState.currentIndex + 1);
  } else {
    finishQuiz();
  }
}

function trackTime() {
  const idx = quizState.currentIndex;
  quizState.timeSpent[idx] += quizState.elapsedThisQuestion;
  stopTimer();
}

// =======================
//  QUESTION NAV
// =======================
function goToQuestion(newIndex) {
  trackTime();
  loadQuestion(newIndex);
}

// =======================
//  FINISH QUIZ
// =======================
function finishQuiz() {
  // prevent double submit in same attempt
  submitQuizBtn.disabled = true;

  trackTime();

  const { questions, selectedAnswers } = quizState;
  let correct = 0;
  let incorrect = 0;
  let skipped = 0;

  questions.forEach((q, i) => {
    if (selectedAnswers[i] === null) skipped++;
    else if (selectedAnswers[i] === q.correctIndex) correct++;
    else incorrect++;
  });

  summaryTotalEl.textContent = questions.length;
  summaryCorrectEl.textContent = correct;
  summaryIncorrectEl.textContent = incorrect;
  summaryScoreEl.textContent = `${Math.round(
    (correct / questions.length) * 100
  )}%`;

  buildResultTable();
  renderCharts(correct, incorrect, skipped);

  quizSection.classList.add("hidden");
  resultSection.classList.remove("hidden");
}

// =======================
//  TABLE & CHARTS
// =======================
function buildResultTable() {
  const { questions, selectedAnswers, timeSpent } = quizState;
  resultTableBody.innerHTML = "";

  questions.forEach((q, i) => {
    const userIndex = selectedAnswers[i];
    const userAnswer =
      userIndex !== null ? q.options[userIndex] : "Not answered";
    const correctAnswer = q.options[q.correctIndex];

    const row = document.createElement("tr");
    row.className = "border-b border-slate-800/70";

    row.innerHTML = `
      <td class="py-2 pr-3">${i + 1}</td>
      <td class="py-2 pr-3">${q.question}</td>
      <td class="py-2 pr-3 ${
        userIndex === q.correctIndex
          ? "text-emerald-300"
          : userIndex === null
          ? "text-slate-300"
          : "text-rose-300"
      }">${userAnswer}</td>
      <td class="py-2 pr-3 text-emerald-200">${correctAnswer}</td>
      <td class="py-2">${timeSpent[i] || 0}s</td>
    `;
    resultTableBody.appendChild(row);
  });
}

function renderCharts(correct, incorrect, skipped) {
  const { questions, timeSpent } = quizState;

  const timeCtx = document.getElementById("timeChart").getContext("2d");
  const distCtx = document.getElementById("distributionChart").getContext("2d");

  // Destroy old charts if they exist (important for retake)
  if (quizState.charts.timeChart) {
    quizState.charts.timeChart.destroy();
  }
  if (quizState.charts.distributionChart) {
    quizState.charts.distributionChart.destroy();
  }

  quizState.charts.timeChart = new Chart(timeCtx, {
    type: "bar",
    data: {
      labels: questions.map((_, i) => `Q${i + 1}`),
      datasets: [
        {
          label: "Time (s)",
          data: timeSpent.map((t) => Math.round(t)),
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
    },
  });

  quizState.charts.distributionChart = new Chart(distCtx, {
    type: "doughnut",
    data: {
      labels: ["Correct", "Incorrect", "Skipped"],
      datasets: [
        {
          data: [correct, incorrect, skipped],
        },
      ],
    },
  });
}

// =======================
//  RESET TO LANDING
// =======================
function resetToLanding() {
  stopTimer();

  // Destroy charts if exist
  if (quizState.charts.timeChart) quizState.charts.timeChart.destroy();
  if (quizState.charts.distributionChart)
    quizState.charts.distributionChart.destroy();

  quizState = {
    selectedCategory: null,
    selectedDifficulty: null,
    questions: [],
    currentIndex: 0,
    selectedAnswers: [],
    timeSpent: [],
    timerIntervalId: null,
    timerRemaining: QUIZ_CONFIG.timePerQuestion,
    elapsedThisQuestion: 0,
    charts: {
      timeChart: null,
      distributionChart: null,
    },
  };

  quizSection.classList.add("hidden");
  resultSection.classList.add("hidden");
  landingSection.classList.remove("hidden");

  categorySelect.value = "";
  difficultySelect.value = "";
  questionCountInput.value = 10;
  landingError.classList.add("hidden");

  // ready for next attempt
  submitQuizBtn.disabled = false;
}
