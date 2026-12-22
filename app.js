```javascript
"use strict";

/* ==========================================
   ANVESHYA AI
   Main Application Engine
   Version 1.1 — Improved & Optimised
========================================== */

const APP = {
  name: "ANVESHYA AI",
  version: "1.1",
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
  selectedClass: "9",
  selectedSubject: "Science",
  selectedPage: "dashboard"
};

function loadState() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(APP.storageKey)
    );

    if (!saved || typeof saved !== "object") {
      return { ...initialState };
    }

    return {
      ...initialState,
      ...saved,
      notes: Array.isArray(saved.notes) ? saved.notes : [],
      tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
      completedTasks: Array.isArray(saved.completedTasks)
        ? saved.completedTasks
        : [],
      quizHistory: Array.isArray(saved.quizHistory)
        ? saved.quizHistory
        : []
    };

  } catch (error) {
    console.error("Storage loading failed:", error);
    return { ...initialState };
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(
      APP.storageKey,
      JSON.stringify(state)
    );

    updateDashboard();

  } catch (error) {
    console.error("Storage saving failed:", error);
    notify("Unable to save data. Check browser storage.");
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getElement(id) {
  return document.getElementById(id);
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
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
    section.classList.toggle(
      "active",
      section.id === page
    );
  });

  document.querySelectorAll(".nav-item[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const breadcrumb = getElement("page-breadcrumb");

  if (breadcrumb) {
    breadcrumb.textContent = pageNames[page];
  }

  state.selectedPage = page;
  saveState();

  getElement("sidebar")?.classList.remove("open");

  renderModule(page);

  refreshIcons();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.addEventListener("click", event => {

  const target = event.target;

  if (!(target instanceof Element)) return;

  const button = target.closest("[data-page]");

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

  const icon = document.querySelector(
    "#theme-toggle svg"
  );

  if (icon) {

    icon.setAttribute(
      "data-lucide",
      state.theme === "light" ? "sun" : "moon"
    );

    refreshIcons();
  }

}

getElement("theme-toggle")?.addEventListener("click", () => {

  state.theme =
    state.theme === "dark" ? "light" : "dark";

  saveState();
  applyTheme();

  notify("Theme updated.");

});

/* ==========================================
   4. MOBILE SIDEBAR
========================================== */

getElement("menu-toggle")?.addEventListener("click", () => {

  getElement("sidebar")?.classList.toggle("open");

});

document.addEventListener("click", event => {

  const sidebar = getElement("sidebar");
  const menu = getElement("menu-toggle");

  if (
    !sidebar ||
    !menu ||
    !(event.target instanceof Node)
  ) return;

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

  const lessons = getElement("lessons-completed");
  const studyTime = getElement("study-time");
  const xp = getElement("xp-points");
  const goal = getElement("daily-goal");

  if (lessons) {
    lessons.textContent = state.lessons;
  }

  if (studyTime) {

    const hours = Math.floor(state.studyMinutes / 60);
    const minutes = state.studyMinutes % 60;

    studyTime.textContent = `${hours}h ${minutes}m`;
  }

  if (xp) {
    xp.textContent = `${state.xp} XP`;
  }

  if (goal) {
    goal.textContent = `${Math.min(100, state.dailyGoal)}%`;
  }

}

function completeLesson() {

  state.lessons++;
  state.xp += 20;

  state.dailyGoal = Math.min(
    100,
    state.dailyGoal + 10
  );

  saveState();

  notify("Lesson completed! +20 XP");

}

/* ==========================================
   6. NOTIFICATION SYSTEM
========================================== */

let toastTimeout;

function notify(message) {

  let toast = getElement("app-toast");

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
      boxShadow: "0 10px 30px #0005",
      maxWidth: "calc(100vw - 40px)"
    });

    document.body.appendChild(toast);

  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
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

  if (renderers[page]) {
    renderers[page]();
  }

}

function moduleCard(content) {

  return `
    <div class="module-card">
      ${content}
    </div>
  `;

}

/* ==========================================
   8. AI TUTOR
========================================== */

function renderAITutor() {

  const root = getElement("ai-tutor-content");

  if (!root) return;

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
        Secure AI backend not connected
      </div>

      <label for="ai-question">Your question</label>

      <textarea
        id="ai-question"
        placeholder="Example: Explain photosynthesis in simple words..."
        rows="5"
        style="width:100%;margin:12px 0;padding:14px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:12px;
        resize:vertical;"
      ></textarea>

      <button class="primary-button" id="ask-ai">
        <i data-lucide="send"></i>
        Ask AI
      </button>

      <div id="ai-response" aria-live="polite"></div>

    </div>

    <div class="module-card" style="margin-top:16px">

      <h3>AI Tutor Capabilities</h3>

      <p>
        Concept explanations, doubt solving,
        summaries, practice questions and
        personalised learning.
      </p>

    </div>
  `;

  getElement("ask-ai")?.addEventListener("click", () => {

    const question = getElement("ai-question")?.value.trim();

    if (!question) {
      notify("Please enter your question first.");
      return;
    }

    getElement("ai-response").innerHTML = `
      <div class="module-card" style="margin-top:15px">

        <strong>AI connection required</strong>

        <p>
          Your question has not been sent.
          A secure AI backend needs to be configured
          before live AI responses are available.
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
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Accountancy",
    "Economics",
    "Business Studies",
    "History",
    "Political Science",
    "Geography",
    "English"
  ],

  "12": [
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Accountancy",
    "Economics",
    "Business Studies",
    "History",
    "Political Science",
    "Geography",
    "English"
  ]

};

function renderLearning() {

  const root = getElement("learning-content");

  if (!root) return;

  root.innerHTML = `
    <div class="module-card">

      <h2>Select Your Class</h2>

      <select
        id="class-select"
        style="padding:12px;width:100%;max-width:300px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:10px;"
      >

        ${Object.keys(subjects).map(classNumber => `

          <option
            value="${classNumber}"
            ${state.selectedClass === classNumber ? "selected" : ""}
          >
            Class ${classNumber}
          </option>

        `).join("")}

      </select>

      <div id="subject-list" style="margin-top:22px"></div>

    </div>
  `;

  getElement("class-select").addEventListener("change", event => {

    state.selectedClass = event.target.value;
    saveState();

    renderSubjects();

  });

  renderSubjects();

}

function renderSubjects() {

  const root = getElement("subject-list");

  if (!root) return;

  const classNumber = state.selectedClass;

  root.innerHTML = `
    <h3>Subjects - Class ${escapeHTML(classNumber)}</h3>

    <div class="tool-grid">

      ${subjects[classNumber].map(subject => `

        <button
          class="tool-card subject-button"
          data-subject="${escapeHTML(subject)}"
        >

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

      getElement("subject-details").innerHTML = `
        <div class="module-card">

          <h3>${escapeHTML(state.selectedSubject)}</h3>

          <p>Class ${escapeHTML(classNumber)}</p>

          <p>
            Chapter content will be populated from
            a verified curriculum dataset.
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

  const root = getElement("labs-content");

  if (!root) return;

  const labs = [

    ["Physics Lab", "Explore motion, forces and energy", "atom"],
    ["Chemistry Lab", "Explore matter and reactions", "flask-conical"],
    ["Biology Lab", "Explore cells and living organisms", "microscope"],
    ["Mathematics Lab", "Explore shapes and patterns", "calculator"]

  ];

  root.innerHTML = `
    <div class="learning-grid">

      ${labs.map(lab => `

        <div class="module-card">

          <i data-lucide="${lab[2]}"></i>

          <h3>${lab[0]}</h3>

          <p>${lab[1]}</p>

          <span class="eyebrow">
            SIMULATIONS TO BE DEVELOPED
          </span>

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

  const root = getElement("exams-content");

  if (!root) return;

  root.innerHTML = `
    <div class="module-card">

      <h2>Knowledge Challenge</h2>

      <p>
        Answer three practice questions and
        check your score.
      </p>

      <div id="quiz-area"></div>

      <button class="primary-button" id="start-quiz">
        Start Quiz
      </button>

    </div>
  `;

  getElement("start-quiz").addEventListener("click", () => {

    getElement("start-quiz").style.display = "none";

    showQuestion();

  });

}

function showQuestion() {

  const root = getElement("quiz-area");

  if (!root) return;

  if (currentQuestion >= quizQuestions.length) {

    finishQuiz();
    return;

  }

  const question = quizQuestions[currentQuestion];

  root.innerHTML = `
    <p>
      Question ${currentQuestion + 1}
      of ${quizQuestions.length}
    </p>

    <h3>${escapeHTML(question.question)}</h3>

    <div id="quiz-options" class="tool-grid">

      ${question.options.map((option, index) => `

        <button
          class="tool-card quiz-option"
          data-answer="${index}"
        >
          ${escapeHTML(option)}
        </button>

      `).join("")}

    </div>

    <div id="quiz-feedback" aria-live="polite"></div>
  `;

  root.querySelectorAll(".quiz-option").forEach(button => {

    button.addEventListener("click", () => {

      if (quizFinished) return;

      const selected = Number(button.dataset.answer);

      const correct = selected === question.answer;

      if (correct) quizScore++;

      root.querySelectorAll(".quiz-option").forEach(option => {
        option.disabled = true;
      });

      getElement("quiz-feedback").innerHTML = `
        <div class="module-card" style="margin-top:15px">

          <strong>
            ${correct ? "Correct answer!" : "Not quite!"}
          </strong>

          <p>${escapeHTML(question.explanation)}</p>

          <button class="primary-button" id="next-question">

            ${currentQuestion === quizQuestions.length - 1
              ? "See Results"
              : "Next Question"}

          </button>

        </div>
      `;

      getElement("next-question").addEventListener("click", () => {

        currentQuestion++;
        showQuestion();

      });

    });

  });

}

function finishQuiz() {

  if (quizFinished) return;

  quizFinished = true;

  const root = getElement("quiz-area");

  if (!root) return;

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

  getElement("restart-quiz").addEventListener(
    "click",
    renderExams
  );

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

  const root = getElement("flashcards-content");

  if (!root) return;

  const index =
    state.flashcardIndex % flashcards.length;

  const card = flashcards[index];

  root.innerHTML = `
    <div class="module-card">

      <span class="eyebrow">
        CARD ${index + 1} / ${flashcards.length}
      </span>

      <div
        id="flashcard"
        style="padding:45px 20px;text-align:center;
        border:1px solid var(--line);border-radius:15px;
        background:var(--surface);margin:20px 0;"
      >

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

  getElement("reveal-card").addEventListener("click", () => {

    getElement("flashcard-text").textContent = card.back;

  });

  getElement("next-card").addEventListener("click", () => {

    state.flashcardIndex =
      (state.flashcardIndex + 1) % flashcards.length;

    saveState();
    renderFlashcards();

  });

}

/* ==========================================
   13. NOTES SYSTEM
========================================== */

function renderNotes() {

  const root = getElement("notes-content");

  if (!root) return;

  root.innerHTML = `
    <div class="module-card">

      <h2>Create a Note</h2>

      <input
        id="note-title"
        placeholder="Note title"
        maxlength="100"
        style="width:100%;padding:12px;margin-bottom:12px;
        border:1px solid var(--line);border-radius:10px;
        background:var(--surface);color:var(--text);"
      >

      <textarea
        id="note-body"
        placeholder="Write your learning notes here..."
        rows="6"
        style="width:100%;padding:12px;
        border:1px solid var(--line);border-radius:10px;
        background:var(--surface);color:var(--text);"
      ></textarea>

      <button
        class="primary-button"
        id="save-note"
        style="margin-top:12px"
      >
        Save Note
      </button>

    </div>

    <div id="notes-list" style="margin-top:20px"></div>
  `;

  getElement("save-note").addEventListener("click", () => {

    const title = getElement("note-title").value.trim();
    const body = getElement("note-body").value.trim();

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

  const list = getElement("notes-list");

  list.innerHTML = state.notes.map(note => `

    <div class="module-card" style="margin-bottom:12px">

      <h3>${escapeHTML(note.title)}</h3>

      <p style="white-space:pre-wrap">
        ${escapeHTML(note.body)}
      </p>

      <button
        class="text-button"
        data-delete-note="${escapeHTML(note.id)}"
      >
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

  const root = getElement("planner-content");

  if (!root) return;

  root.innerHTML = `
    <div class="module-card">

      <h2>Add Study Task</h2>

      <input
        id="task-input"
        placeholder="Example: Revise Mathematics"
        maxlength="150"
        style="width:100%;padding:12px;margin-bottom:12px;
        background:var(--surface);color:var(--text);
        border:1px solid var(--line);border-radius:10px;"
      >

      <input
        id="task-date"
        type="date"
        style="padding:12px;background:var(--surface);
        color:var(--text);border:1px solid var(--line);
        border-radius:10px;"
      >

      <button
        class="primary-button"
        id="add-task"
        style="margin-left:8px"
      >
        Add Task
      </button>

    </div>

    <div id="task-list" style="margin-top:20px"></div>
  `;

  getElement("add-task").addEventListener("click", () => {

    const input = getElement("task-input");
    const date = getElement("task-date");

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

  const list = getElement("task-list");

  if (!list) return;

  list.innerHTML = state.tasks.map(task => `

    <div
      class="module-card"
      style="display:flex;align-items:center;
      gap:12px;margin-bottom:10px"
    >

      <input
        type="checkbox"
        data-task="${escapeHTML(task.id)}"
        ${task.completed ? "checked" : ""}
      >

      <div style="flex:1">

        <strong style="${
          task.completed ? "text-decoration:line-through" : ""
        }">

          ${escapeHTML(task.title)}

        </strong>

        <p>${escapeHTML(task.date || "No deadline")}</p>

      </div>

      <button
        class="text-button"
        data-remove-task="${escapeHTML(task.id)}"
      >
        Delete
      </button>

    </div>

  `).join("") || "<p>No tasks added yet.</p>";

  list.querySelectorAll("[data-task]").forEach(input => {

    input.addEventListener("change", () => {

      const task = state.tasks.find(
        item => item.id === input.dataset.task
      );

      if (!task) return;

      task.completed = input.checked;

      saveState();
      renderTaskList();

    });

  });

  list.querySelectorAll("[data-remove-task]").forEach(button => {

    button.addEventListener("click", () => {

      state.tasks = state.tasks.filter(
        task => task.id !== button.dataset.removeTask
      );

      saveState();
      renderTaskList();

      notify("Task deleted.");

    });

  });

}

/* ==========================================
   15. ANALYTICS
========================================== */

function renderAnalytics() {

  const root = getElement("analytics-content");

  if (!root) return;

  const total = state.quizHistory.length;

  const average = total
    ? Math.round(
        state.quizHistory.reduce(
          (sum, quiz) =>
            sum + quiz.score / quiz.total * 100,
          0
        ) / total
      )
    : 0;

  const completed = state.tasks.filter(
    task => task.completed
  ).length;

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

      <p>Completed tasks: ${completed}</p>

      <p>
        Task completion:
        ${
          state.tasks.length
            ? Math.round(completed / state.tasks.length * 100)
            : 0
        }%
      </p>

    </div>
  `;

}

/* ==========================================
   16. ACHIEVEMENTS
========================================== */

function renderAchievements() {

  const root = getElement("achievements-content");

  if (!root) return;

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

          <i
            data-lucide="award"
            style="color:${badge[2] ? "#50d6a0" : "#8b94a9"}"
          ></i>

          <h3>${badge[0]}</h3>

          <p>${badge[1]}</p>

          <strong>
            ${badge[2] ? "UNLOCKED" : "LOCKED"}
          </strong>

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

  const root = getElement("career-content");

  if (!root) return;

  const careers = [

    ["Engineering", "Technology, mathematics and problem solving."],

    ["Medicine", "Healthcare, biology and human sciences."],

    ["Research", "Scientific discovery and innovation."],

    ["Design", "Creativity, communication and visual thinking."],

    ["Business", "Management, finance and entrepreneurship."],

    ["Humanities", "Society, culture, history and public policy."]

  ];

  root.innerHTML = `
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

  const root = getElement("settings-content");

  if (!root) return;

  root.innerHTML = `
    <div class="module-card">

      <h2>Appearance</h2>

      <p>Choose your preferred interface theme.</p>

      <button class="primary-button" id="settings-theme">
        Switch Theme
      </button>

      <hr style="border-color:var(--line);margin:25px 0">

      <h2>Learning Data</h2>

      <p>
        Your learning data is stored locally
        in this browser.
      </p>

      <button class="primary-button" id="export-data">
        Export My Data
      </button>

      <button
        class="primary-button"
        id="reset-data"
        style="background:#a33b55;margin-left:8px"
      >
        Reset All Data
      </button>

    </div>
  `;

  getElement("settings-theme").addEventListener("click", () => {

    state.theme =
      state.theme === "dark" ? "light" : "dark";

    saveState();
    applyTheme();
    renderSettings();

  });

  getElement("export-data").addEventListener("click", () => {

    try {

      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = "anveshya-learning-data.json";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      notify("Data export started.");

    } catch (error) {

      console.error(error);
      notify("Unable to export data.");

    }

  });

  getElement("reset-data").addEventListener("click", () => {

    if (!confirm(
      "Are you sure you want to erase all your saved learning data?"
    )) {
      return;
    }

    state = {
      ...initialState,
      notes: [],
      tasks: [],
      completedTasks: [],
      quizHistory: []
    };

    saveState();
    applyTheme();

    navigateTo("dashboard");

    notify("Learning data reset.");

  });

}

/* ==========================================
   19. APPLICATION INITIALISATION
========================================== */

function initialiseApp() {

  applyTheme();

  updateDashboard();

  refreshIcons();

  const requestedPage = state.selectedPage;

  navigateTo(
    pageNames[requestedPage]
      ? requestedPage
      : "dashboard"
  );

  console.log(
    "%c ANVESHYA AI ",
    "background:#805dff;color:white;font-size:18px;font-weight:bold;padding:8px"
  );

  console.log(
    "Application version:",
    APP.version
  );

  console.log(
    "Application initialised successfully."
  );

}

/* ==========================================
   20. STARTUP
========================================== */

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initialiseApp,
    { once: true }
  );

} else {

  initialiseApp();

}
```
