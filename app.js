
"use strict";

/* ==========================================
   ANVESHYA AI
   Main Application Engine
   Version 1.0
========================================== */

const APP = {
  name: "ANVESHYA AI",
  storageKey: "anveshya_app_v1"
};

/* ==========================================
   1. APPLICATION DATA
========================================== */

const initialState = {
  lessons: 0,
  xp: 0,
  studyMinutes: 0,
  dailyGoal: 0,
  notes: [],
  tasks: [],
  completedTasks: [],
  quizHistory: [],
  flashcardIndex: 0,
  theme: "dark",
  selectedClass: "6",
  selectedSubject: "Science",
  selectedPage: "dashboard"
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(APP.storageKey));
    return saved ? { ...initialState, ...saved } : { ...initialState };
  } catch {
    return { ...initialState };
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(APP.storageKey, JSON.stringify(state));
  updateDashboard();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

/* ==========================================
   2. PAGE NAVIGATION
========================================== */

const pageNames = {
  dashboard: "Dashboard",
  "ai-tutor": "AI Tutor",
  learning: "Learning Library",
  "virtual-labs": "Virtual Labs",
  exams: "Exam Centre",
  flashcards: "Flashcards",
  notes: "My Notes",
  planner: "Study Planner",
  analytics: "Analytics",
  achievements: "Achievements",
  career: "Career Explorer",
  settings: "Settings"
};

function navigateTo(page) {
  if (!pageNames[page]) return;

  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll(".nav-item[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  document.getElementById("page-breadcrumb").textContent =
    pageNames[page];

  state.selectedPage = page;
  saveState();

  document.getElementById("sidebar").classList.remove("open");

  renderModule(page);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-page]");

  if (button) {
    navigateTo(button.dataset.page);
  }
});

/* ==========================================
   3. THEME SYSTEM
========================================== */

function applyTheme() {
  document.body.classList.toggle(
    "light-theme",
    state.theme === "light"
  );

  const icon = document.querySelector("#theme-toggle svg");

  if (icon) {
    icon.setAttribute(
      "data-lucide",
      state.theme === "light" ? "sun" : "moon"
    );

    refreshIcons();
  }
}

document.getElementById("theme-toggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
});

/* ==========================================
   4. MOBILE SIDEBAR
========================================== */

document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.addEventListener("click", event => {
  const sidebar = document.getElementById("sidebar");
  const menu = document.getElementById("menu-toggle");

  if (
    window.innerWidth <= 760 &&
    sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !menu.contains(event.target)
  ) {
    sidebar.classList.remove("open");
  }
});

/* ==========================================
   5. DASHBOARD STATISTICS
========================================== */

function updateDashboard() {
  document.getElementById("lessons-completed").textContent =
    state.lessons;

  document.getElementById("study-time").textContent =
    `${Math.floor(state.studyMinutes / 60)}h ${state.studyMinutes % 60}m`;

  document.getElementById("xp-points").textContent =
    `${state.xp} XP`;

  const goal = state.dailyGoal;

  document.getElementById("daily-goal").textContent =
    `${goal}%`;
}

function completeLesson() {
  state.lessons++;
  state.xp += 20;
  state.dailyGoal = Math.min(100, state.dailyGoal + 10);

  saveState();
  notify("Lesson completed! +20 XP");
}

/* ==========================================
   6. NOTIFICATION SYSTEM
========================================== */

function notify(message) {
  let toast = document.getElementById("app-toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "25px",
      right: "25px",
      zIndex: "9999",
      padding: "14px 20px",
      background: "#182642",
      color: "#ffffff",
      border: "1px solid #9875ff",
      borderRadius: "12px",
      fontSize: "12px",
      boxShadow: "0 10px 30px #0005"
    });

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    toast.style.display = "none";
  }, 2800);
}

/* ==========================================
   7. MODULE RENDERING
========================================== */

function renderModule(page) {
  const renderers = {
    "ai-tutor": renderAITutor,
    learning: renderLearning,
    "virtual-labs": renderLabs,
    exams: renderExams,
    flashcards: renderFlashcards,
    notes: renderNotes,
    planner: renderPlanner,
    analytics: renderAnalytics,
    achievements: renderAchievements,
    career: renderCareer,
    settings: renderSettings
  };

  if (renderers[page]) renderers[page]();
}

function moduleCard(content) {
  return `<div class="module-card">${content}</div>`;
}

/* ==========================================
   8. AI TUTOR
========================================== */

function renderAITutor() {
  const root = document.getElementById("ai-tutor-content");

  root.innerHTML = `
    <div class="module-card">
      <div class="ai-banner-icon">
        <i data-lucide="sparkles"></i>
      </div>

      <h2>ANVESHYA AI Assistant</h2>

      <p>
        Ask questions about Science, Mathematics,
        Technology and other learning topics.
      </p>

      <div class="ai-status">
        <span class="status-dot"></span>
        AI backend not connected yet
      </div>

      <label for="ai-question">Your question</label>

      <textarea id="ai-question"
        placeholder="Example: Explain photosynthesis in simple words..."
        rows="5"
        style="width:100%;margin:12px 0;padding:14px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:12px;
        resize:vertical;"></textarea>

      <button class="primary-button" id="ask-ai">
        <i data-lucide="send"></i>
        Ask AI
      </button>

      <div id="ai-response" aria-live="polite"></div>
    </div>

    <div class="module-card" style="margin-top:16px">
      <h3>AI Tutor capabilities planned</h3>
      <p>Concept explanations, doubt solving, summaries,
      practice questions and personalised learning.</p>
    </div>
  `;

  document.getElementById("ask-ai").addEventListener("click", () => {
    const question = document.getElementById("ai-question").value.trim();

    if (!question) {
      notify("Please enter your question first.");
      return;
    }

    document.getElementById("ai-response").innerHTML = `
      <div class="module-card" style="margin-top:15px">
        <strong>AI connection required</strong>
        <p>
          Your question has not been sent. The secure AI backend
          has not been configured yet.
        </p>
      </div>
    `;
  });

  refreshIcons();
}

/* ==========================================
   9. LEARNING LIBRARY
========================================== */

const subjects = {
  "1": ["English", "Mathematics", "Environmental Studies"],
  "2": ["English", "Mathematics", "Environmental Studies"],
  "3": ["English", "Mathematics", "Environmental Studies"],
  "4": ["English", "Mathematics", "Environmental Studies"],
  "5": ["English", "Mathematics", "Environmental Studies"],
  "6": ["Mathematics", "Science", "Social Science", "English"],
  "7": ["Mathematics", "Science", "Social Science", "English"],
  "8": ["Mathematics", "Science", "Social Science", "English"],
  "9": ["Mathematics", "Science", "Social Science", "English"],
  "10": ["Mathematics", "Science", "Social Science", "English"],
  "11": [
    "Physics", "Chemistry", "Biology",
    "Mathematics", "Accountancy", "Economics",
    "Business Studies", "History", "Political Science",
    "Geography", "English"
  ]
};

function renderLearning() {
  const root = document.getElementById("learning-content");

  root.innerHTML = `
    <div class="module-card">

      <h2>Select Your Class</h2>

      <select id="class-select"
        style="padding:12px;width:100%;max-width:300px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:10px;">

        ${Object.keys(subjects).map(classNumber => `
          <option value="${classNumber}"
            ${state.selectedClass === classNumber ? "selected" : ""}>
            Class ${classNumber}
          </option>
        `).join("")}

      </select>

      <div id="subject-list" style="margin-top:22px"></div>

    </div>
  `;

  document.getElementById("class-select").addEventListener("change", event => {
    state.selectedClass = event.target.value;
    saveState();
    renderSubjects();
  });

  renderSubjects();
}

function renderSubjects() {
  const root = document.getElementById("subject-list");
  const classNumber = state.selectedClass;

  root.innerHTML = `
    <h3>Subjects - Class ${classNumber}</h3>

    <div class="tool-grid">

      ${subjects[classNumber].map(subject => `
        <button class="tool-card subject-button"
          data-subject="${escapeHTML(subject)}">

          <i data-lucide="book-open"></i>
          <strong>${escapeHTML(subject)}</strong>
          <span>Explore subject</span>

        </button>
      `).join("")}

    </div>

    <div id="subject-details" style="margin-top:22px"></div>
  `;

  root.querySelectorAll(".subject-button").forEach(button => {
    button.addEventListener("click", () => {
      state.selectedSubject = button.dataset.subject;
      saveState();

      document.getElementById("subject-details").innerHTML = `
        <div class="module-card">
          <h3>${escapeHTML(state.selectedSubject)}</h3>
          <p>Class ${escapeHTML(classNumber)}</p>
          <p>
            Chapter content will be populated from the
            verified curriculum dataset in the next development stage.
          </p>
        </div>
      `;
    });
  });

  refreshIcons();
}

/* ==========================================
   10. VIRTUAL LABS
========================================== */

function renderLabs() {
  const root = document.getElementById("labs-content");

  root.innerHTML = `
    <div class="learning-grid">

      ${[
        ["Physics Lab", "Explore motion, forces and energy", "atom"],
        ["Chemistry Lab", "Explore matter and reactions", "flask-conical"],
        ["Biology Lab", "Explore cells and living organisms", "microscope"],
        ["Mathematics Lab", "Explore shapes and patterns", "calculator"]
      ].map(lab => `
        <div class="module-card">
          <i data-lucide="${lab[2]}"></i>
          <h3>${lab[0]}</h3>
          <p>${lab[1]}</p>
          <span class="eyebrow">SIMULATIONS TO BE DEVELOPED</span>
        </div>
      `).join("")}

    </div>
  `;

  refreshIcons();
}

/* ==========================================
   11. QUIZ SYSTEM
========================================== */

const quizQuestions = [
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Venus", "Jupiter"],
    answer: 1,
    explanation: "Mars appears reddish because of iron oxide on its surface."
  },
  {
    question: "What is the chemical symbol of water?",
    options: ["CO2", "O2", "H2O", "NaCl"],
    answer: 2,
    explanation: "A water molecule contains two hydrogen atoms and one oxygen atom."
  },
  {
    question: "How many sides does a triangle have?",
    options: ["2", "3", "4", "5"],
    answer: 1,
    explanation: "A triangle is a polygon with three sides."
  }
];

let currentQuestion = 0;
let quizScore = 0;
let quizFinished = false;

function renderExams() {
  currentQuestion = 0;
  quizScore = 0;
  quizFinished = false;

  const root = document.getElementById("exams-content");

  root.innerHTML = `
    <div class="module-card">
      <h2>Knowledge Challenge</h2>
      <p>Answer three practice questions and check your score.</p>

      <div id="quiz-area"></div>

      <button class="primary-button" id="start-quiz">
        Start Quiz
      </button>
    </div>
  `;

  document.getElementById("start-quiz").addEventListener("click", () => {
    document.getElementById("start-quiz").style.display = "none";
    showQuestion();
  });
}

function showQuestion() {
  const root = document.getElementById("quiz-area");

  if (currentQuestion >= quizQuestions.length) {
    finishQuiz();
    return;
  }

  const question = quizQuestions[currentQuestion];

  root.innerHTML = `
    <p>Question ${currentQuestion + 1} of ${quizQuestions.length}</p>

    <h3>${escapeHTML(question.question)}</h3>

    <div id="quiz-options" class="tool-grid">
      ${question.options.map((option,index) => `
        <button class="tool-card quiz-option"
          data-answer="${index}">
          ${escapeHTML(option)}
        </button>
      `).join("")}
    </div>

    <div id="quiz-feedback" aria-live="polite"></div>
  `;

  root.querySelectorAll(".quiz-option").forEach(button => {
    button.addEventListener("click", () => {
      const selected = Number(button.dataset.answer);
      const correct = selected === question.answer;

      if (correct) quizScore++;

      root.querySelectorAll(".quiz-option").forEach(option => {
        option.disabled = true;
      });

      document.getElementById("quiz-feedback").innerHTML = `
        <div class="module-card" style="margin-top:15px">
          <strong>${correct ? "Correct answer!" : "Not quite!"}</strong>
          <p>${escapeHTML(question.explanation)}</p>
          <button class="primary-button" id="next-question">
            ${currentQuestion === quizQuestions.length - 1 ? "See Results" : "Next Question"}
          </button>
        </div>
      `;

      document.getElementById("next-question").addEventListener("click", () => {
        currentQuestion++;
        showQuestion();
      });
    });
  });
}

function finishQuiz() {
  const root = document.getElementById("quiz-area");

  const earnedXP = quizScore * 10;

  state.xp += earnedXP;
  state.quizHistory.push({
    score: quizScore,
    total: quizQuestions.length,
    date: new Date().toISOString()
  });

  saveState();

  root.innerHTML = `
    <div class="module-card">
      <h2>Quiz Completed!</h2>
      <h1>${quizScore} / ${quizQuestions.length}</h1>
      <p>You earned ${earnedXP} XP.</p>
      <button class="primary-button" id="restart-quiz">
        Try Again
      </button>
    </div>
  `;

  document.getElementById("restart-quiz").addEventListener("click", renderExams);
}

/* ==========================================
   12. FLASHCARDS
========================================== */

const flashcards = [
  {
    front: "What is photosynthesis?",
    back: "The process by which green plants use sunlight to make food."
  },
  {
    front: "What is a prime number?",
    back: "A whole number greater than 1 with exactly two positive factors."
  },
  {
    front: "What is gravity?",
    back: "The attractive force between objects that have mass."
  }
];

function renderFlashcards() {
  const root = document.getElementById("flashcards-content");

  const card = flashcards[state.flashcardIndex % flashcards.length];

  root.innerHTML = `
    <div class="module-card">
      <span class="eyebrow">
        CARD ${state.flashcardIndex + 1}
      </span>

      <div id="flashcard"
        style="padding:45px 20px;text-align:center;
        border:1px solid var(--line);border-radius:15px;
        background:var(--surface);margin:20px 0;">

        <h2 id="flashcard-text">
          ${escapeHTML(card.front)}
        </h2>

        <p>Tap reveal to see the answer.</p>

      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap">

        <button class="primary-button" id="reveal-card">
          Reveal Answer
        </button>

        <button class="primary-button" id="next-card">
          Next Card
        </button>

      </div>
    </div>
  `;

  document.getElementById("reveal-card").addEventListener("click", () => {
    document.getElementById("flashcard-text").textContent = card.back;
  });

  document.getElementById("next-card").addEventListener("click", () => {
    state.flashcardIndex++;
    saveState();
    renderFlashcards();
  });
}

/* ==========================================
   13. NOTES SYSTEM
========================================== */

function renderNotes() {
  const root = document.getElementById("notes-content");

  root.innerHTML = `
    <div class="module-card">

      <h2>Create a Note</h2>

      <input id="note-title"
        placeholder="Note title"
        maxlength="100"
        style="width:100%;padding:12px;margin-bottom:12px;
        border:1px solid var(--line);border-radius:10px;
        background:var(--surface);color:var(--text);">

      <textarea id="note-body"
        placeholder="Write your learning notes here..."
        rows="6"
        style="width:100%;padding:12px;
        border:1px solid var(--line);border-radius:10px;
        background:var(--surface);color:var(--text);"></textarea>

      <button class="primary-button" id="save-note"
        style="margin-top:12px">
        Save Note
      </button>

    </div>

    <div id="notes-list" style="margin-top:20px"></div>
  `;

  document.getElementById("save-note").addEventListener("click", () => {
    const title = document.getElementById("note-title").value.trim();
    const body = document.getElementById("note-body").value.trim();

    if (!title || !body) {
      notify("Enter both title and note content.");
      return;
    }

    state.notes.push({
      id: crypto.randomUUID(),
      title,
      body,
      createdAt: new Date().toISOString()
    });

    saveState();
    renderNotes();
    notify("Note saved successfully!");
  });

  const list = document.getElementById("notes-list");

  list.innerHTML = state.notes.map(note => `
    <div class="module-card" style="margin-bottom:12px">
      <h3>${escapeHTML(note.title)}</h3>
      <p style="white-space:pre-wrap">${escapeHTML(note.body)}</p>

      <button class="text-button"
        data-delete-note="${escapeHTML(note.id)}">
        Delete Note
      </button>
    </div>
  `).join("") || "<p>No notes yet. Create your first note!</p>";

  list.querySelectorAll("[data-delete-note]").forEach(button => {
    button.addEventListener("click", () => {
      state.notes = state.notes.filter(
        note => note.id !== button.dataset.deleteNote
      );

      saveState();
      renderNotes();
      notify("Note deleted.");
    });
  });
}

/* ==========================================
   14. STUDY PLANNER
========================================== */

function renderPlanner() {
  const root = document.getElementById("planner-content");

  root.innerHTML = `
    <div class="module-card">
      <h2>Add Study Task</h2>

      <input id="task-input"
        placeholder="Example: Revise Mathematics"
        maxlength="150"
        style="width:100%;padding:12px;margin-bottom:12px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:10px;">

      <input id="task-date" type="date"
        style="padding:12px;background:var(--surface);
        color:var(--text);border:1px solid var(--line);
        border-radius:10px;">

      <button class="primary-button" id="add-task"
        style="margin-left:8px">
        Add Task
      </button>
    </div>

    <div id="task-list" style="margin-top:20px"></div>
  `;

  document.getElementById("add-task").addEventListener("click", () => {
    const input = document.getElementById("task-input");
    const date = document.getElementById("task-date");

    if (!input.value.trim()) {
      notify("Enter a task first.");
      return;
    }

    state.tasks.push({
      id: crypto.randomUUID(),
      title: input.value.trim(),
      date: date.value,
      completed: false
    });

    saveState();
    renderPlanner();
    notify("Task added!");
  });

  renderTaskList();
}

function renderTaskList() {
  const list = document.getElementById("task-list");
  if (!list) return;

  list.innerHTML = state.tasks.map(task => `
    <div class="module-card"
      style="display:flex;align-items:center;gap:12px;margin-bottom:10px">

      <input type="checkbox"
        data-task="${escapeHTML(task.id)}"
        ${task.completed ? "checked" : ""}>

      <div style="flex:1">
        <strong style="${task.completed ? "text-decoration:line-through" : ""}">
          ${escapeHTML(task.title)}
        </strong>
        <p>${escapeHTML(task.date || "No deadline")}</p>
      </div>

      <button class="text-button"
        data-remove-task="${escapeHTML(task.id)}">
        Delete
      </button>

    </div>
  `).join("") || "<p>No tasks added yet.</p>";

  list.querySelectorAll("[data-task]").forEach(input => {
    input.addEventListener("change", () => {
      const task = state.tasks.find(
        item => item.id === input.dataset.task
      );

      if (task) {
        task.completed = input.checked;
        saveState();
        renderTaskList();
      }
    });
  });

  list.querySelectorAll("[data-remove-task]").forEach(button => {
    button.addEventListener("click", () => {
      state.tasks = state.tasks.filter(
        task => task.id !== button.dataset.removeTask
      );

      saveState();
      renderTaskList();
    });
  });
}

/* ==========================================
   15. ANALYTICS
========================================== */

function renderAnalytics() {
  const root = document.getElementById("analytics-content");

  const total = state.quizHistory.length;

  const average = total
    ? Math.round(
        state.quizHistory.reduce((sum, quiz) => sum + quiz.score / quiz.total * 100, 0) / total
      )
    : 0;

  root.innerHTML = `
    <div class="stats-grid">

      <div class="stat-card">
        <span>Lessons Completed</span>
        <strong>${state.lessons}</strong>
      </div>

      <div class="stat-card">
        <span>Total XP</span>
        <strong>${state.xp}</strong>
      </div>

      <div class="stat-card">
        <span>Study Minutes</span>
        <strong>${state.studyMinutes}</strong>
      </div>

      <div class="stat-card">
        <span>Average Quiz Score</span>
        <strong>${average}%</strong>
      </div>

    </div>

    <div class="module-card">
      <h3>Learning Overview</h3>
      <p>Quiz attempts: ${total}</p>
      <p>Saved notes: ${state.notes.length}</p>
      <p>Study tasks: ${state.tasks.length}</p>
      <p>Completed tasks: ${state.tasks.filter(t => t.completed).length}</p>
    </div>
  `;
}

/* ==========================================
   16. ACHIEVEMENTS
========================================== */

function renderAchievements() {
  const root = document.getElementById("achievements-content");

  const badges = [
    ["First Steps", "Complete your first lesson", state.lessons >= 1],
    ["Knowledge Seeker", "Earn 100 XP", state.xp >= 100],
    ["Note Maker", "Create your first note", state.notes.length >= 1],
    ["Quiz Explorer", "Complete your first quiz", state.quizHistory.length >= 1],
    ["Dedicated Learner", "Complete 10 lessons", state.lessons >= 10]
  ];

  root.innerHTML = `
    <div class="learning-grid">
      ${badges.map(badge => `
        <div class="module-card">
          <i data-lucide="award"
            style="color:${badge[2] ? "#50d6a0" : "#8b94a9"}"></i>

          <h3>${badge[0]}</h3>
          <p>${badge[1]}</p>
          <strong>${badge[2] ? "UNLOCKED" : "LOCKED"}</strong>
        </div>
      `).join("")}
    </div>
  `;

  refreshIcons();
}

/* ==========================================
   17. CAREER EXPLORER
========================================== */

function renderCareer() {
  const careers = [
    ["Engineering", "Technology, mathematics and problem solving."],
    ["Medicine", "Healthcare, biology and human sciences."],
    ["Research", "Scientific discovery and innovation."],
    ["Design", "Creativity, communication and visual thinking."],
    ["Business", "Management, finance and entrepreneurship."],
    ["Humanities", "Society, culture, history and public policy."]
  ];

  document.getElementById("career-content").innerHTML = `
    <div class="learning-grid">
      ${careers.map(career => `
        <div class="module-card">
          <h3>${career[0]}</h3>
          <p>${career[1]}</p>
        </div>
      `).join("")}
    </div>
  `;
}

/* ==========================================
   18. SETTINGS
========================================== */

function renderSettings() {
  document.getElementById("settings-content").innerHTML = `
    <div class="module-card">

      <h2>Appearance</h2>

      <p>Choose your preferred interface theme.</p>

      <button class="primary-button" id="settings-theme">
        Switch Theme
      </button>

      <hr style="border-color:var(--line);margin:25px 0">

      <h2>Learning Data</h2>

      <p>Your current data is stored locally in this browser.</p>

      <button class="primary-button" id="export-data">
        Export My Data
      </button>

      <button class="primary-button" id="reset-data"
        style="background:#a33b55;margin-left:8px">
        Reset All Data
      </button>

    </div>
  `;

  document.getElementById("settings-theme").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
    renderSettings();
  });

  document.getElementById("export-data").addEventListener("click", () => {
    const blob = new Blob(
      [JSON.stringify(state, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "anveshya-learning-data.json";
    anchor.click();

    URL.revokeObjectURL(url);
    notify("Data export started.");
  });

  document.getElementById("reset-data").addEventListener("click", () => {
    if (!confirm("Are you sure you want to erase all your saved learning data?")) {
      return;
    }

    state = { ...initialState };
    saveState();
    applyTheme();
    navigateTo("dashboard");
    notify("Learning data reset.");
  });
}

/* ==========================================
   19. ICON INITIALISATION
========================================== */

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

/* ==========================================
   20. APPLICATION STARTUP
========================================== */

function initialiseApp() {
  applyTheme();
  updateDashboard();
  refreshIcons();

  navigateTo("dashboard");

  console.log(
    "%c ANVESHYA AI ",
    "background:#805dff;color:white;font-size:18px;font-weight:bold;padding:8px"
  );

  console.log("Application initialised.");
}

document.addEventListener("DOMContentLoaded", initialiseApp);
