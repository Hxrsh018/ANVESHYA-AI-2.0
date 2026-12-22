/* =====================================================
   ANVESHYA AI 2.0
   Main Application Controller
   ===================================================== */

"use strict";

const APP = {
    name: "ANVESHYA AI",
    storageKey: "anveshya_app_v1"
};

const initialState = {
    lessons: [],
    xp: 0,
    studyMinutes: 0,
    dailyGoal: 60,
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

let state = loadState();
let currentQuizQuestion = null;
let activeQuiz = false;
let flashcards = [];
let flashcardFlipped = false;

/* =====================================================
   1. BASIC HELPERS
   ===================================================== */

function $(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    if (window.AnveshyaUtils) {
        return AnveshyaUtils.escapeHTML(value);
    }

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function makeId() {
    return window.AnveshyaUtils
        ? AnveshyaUtils.generateId()
        : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function notify(message) {
    const container = $("toastContainer");

    if (!container) {
        console.log(message);
        return;
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/* =====================================================
   2. APPLICATION STORAGE
   ===================================================== */

function loadState() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(APP.storageKey) || "{}"
        );

        return {
            ...initialState,
            ...saved,
            notes: Array.isArray(saved.notes) ? saved.notes : [],
            tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
            lessons: Array.isArray(saved.lessons) ? saved.lessons : [],
            completedTasks: Array.isArray(saved.completedTasks)
                ? saved.completedTasks : [],
            quizHistory: Array.isArray(saved.quizHistory)
                ? saved.quizHistory : []
        };
    } catch (error) {
        console.error("State loading error:", error);
        return { ...initialState };
    }
}

function saveState() {
    try {
        localStorage.setItem(
            APP.storageKey,
            JSON.stringify(state)
        );

        updateDashboard();
        return true;
    } catch (error) {
        console.error("State saving error:", error);
        notify("Unable to save data.");
        return false;
    }
}

/* =====================================================
   3. PAGE NAVIGATION
   ===================================================== */

const pageNames = {
    dashboard: "Dashboard",
    "ai-tutor": "AI Tutor",
    learning: "Learning Universe",
    "virtual-labs": "Virtual Labs",
    exams: "Exams & Quizzes",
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

    document.querySelectorAll(".page").forEach(section => {
        section.classList.toggle(
            "active",
            section.id === `page-${page}`
        );
    });

    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    if ($("pageTitle")) {
        $("pageTitle").textContent = pageNames[page];
    }

    if ($("pageSubtitle")) {
        $("pageSubtitle").textContent =
            page === "dashboard"
                ? "Welcome to your personal learning universe."
                : `Explore ${pageNames[page]}.`;
    }

    state.selectedPage = page;
    saveState();

    closeSidebar();
    renderPage(page);
    refreshIcons();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderPage(page) {
    const renderers = {
        dashboard: updateDashboard,
        learning: renderLearning,
        "virtual-labs": renderLabs,
        exams: renderQuizWelcome,
        flashcards: renderFlashcards,
        notes: renderNotes,
        planner: renderTasks,
        analytics: renderAnalytics,
        achievements: renderAchievements,
        career: renderCareer
    };

    if (renderers[page]) {
        renderers[page]();
    }

    if (page === "ai-tutor") {
        renderTutorSuggestions();
    }
}

/* =====================================================
   4. THEME
   ===================================================== */

function applyTheme() {
    document.body.classList.toggle(
        "light-theme",
        state.theme === "light"
    );
}

function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
    notify("Theme updated.");
}

/* =====================================================
   5. MOBILE SIDEBAR
   ===================================================== */

function openSidebar() {
    $("sidebar")?.classList.add("open");
    $("sidebarOverlay")?.classList.add("active");
}

function closeSidebar() {
    $("sidebar")?.classList.remove("open");
    $("sidebarOverlay")?.classList.remove("active");
}

/* =====================================================
   6. DASHBOARD
   ===================================================== */

function updateDashboard() {
    const lessonCount = state.lessons.length;
    const minutes = Number(state.studyMinutes) || 0;
    const xp = Number(state.xp) || 0;

    const values = {
        statLessons: lessonCount,
        statMinutes: minutes,
        statXP: xp,
        statGoal: Math.min(
            100,
            Math.round((minutes / Math.max(1, state.dailyGoal)) * 100)
        ) + "%",
        topbarXP: xp + " XP"
    };

    Object.entries(values).forEach(([id, value]) => {
        if ($(id)) $(id).textContent = value;
    });

    const learning = $("continueLearning");

    if (learning) {
        learning.innerHTML = lessonCount
            ? `<p>${lessonCount} lessons completed. Keep learning!</p>`
            : `<p class="empty-state">Start exploring the Learning Universe.</p>`;
    }

    const tasks = $("dashboardTasks");

    if (tasks) {
        const pending = state.tasks.filter(task => !task.completed);

        tasks.innerHTML = pending.length
            ? pending.slice(0, 4).map(task =>
                `<p class="task-preview">${escapeHTML(task.title)}</p>`
            ).join("")
            : `<p class="empty-state">No pending tasks. Great work!</p>`;
    }
}

function completeLesson(lessonId) {
    if (!state.lessons.includes(lessonId)) {
        state.lessons.push(lessonId);
        state.xp += 10;
        saveState();
        notify("Lesson completed! +10 XP");
    }
}

/* =====================================================
   7. LEARNING UNIVERSE - DATABASE CONNECTION
   ===================================================== */

function getDatabase() {
    return window.ANVESHYA_DATA || null;
}

function getSubjectsForClass(classNumber) {
    const db = getDatabase();

    if (!db) return [];

    const classInfo = db.getClass
        ? db.getClass(classNumber)
        : db.classes?.[String(classNumber)];

    if (!classInfo) return [];

    if (Array.isArray(classInfo.subjects)) {
        return classInfo.subjects;
    }

    if (classInfo.streams && typeof classInfo.streams === "object") {
        return [...new Set(
            Object.values(classInfo.streams).flat()
        )];
    }

    return [];
}

function updateSubjectOptions() {
    const selector = $("subjectSelector");
    if (!selector) return;

    const subjects = getSubjectsForClass(state.selectedClass);

    if (!subjects.length) return;

    selector.innerHTML = subjects.map(subject =>
        `<option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>`
    ).join("");

    if (subjects.includes(state.selectedSubject)) {
        selector.value = state.selectedSubject;
    } else {
        state.selectedSubject = subjects[0];
        selector.value = subjects[0];
    }
}

function renderLearning() {
    const db = getDatabase();
    const container = $("learningContent");

    if (!container) return;

    if (!db) {
        container.innerHTML = "<p>Educational database unavailable.</p>";
        return;
    }

    const lessons = db.getLessons(
        state.selectedClass,
        state.selectedSubject
    );

    if (!lessons.length) {
        container.innerHTML = `
            <div class="content-card">
                <h3>${escapeHTML(state.selectedSubject)}</h3>
                <p>
                    Learning content for Class
                    ${escapeHTML(state.selectedClass)}
                    is not available in the current starter database.
                </p>
                <p>More lessons can be added to data.js.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = lessons.map(lesson => `
        <article class="content-card lesson-card">
            <span class="eyebrow">${escapeHTML(lesson.category || "LESSON")}</span>
            <h3>${escapeHTML(lesson.title)}</h3>
            <p>${escapeHTML(lesson.difficulty || "Learning resource")}</p>
            <p>${Number(lesson.estimatedMinutes) || 0} minutes</p>

            <h4>Topics</h4>
            <ul>
                ${(lesson.topics || []).map(topic =>
                    `<li>${escapeHTML(topic)}</li>`
                ).join("")}
            </ul>

            <button class="primary-btn"
                data-complete-lesson="${escapeHTML(lesson.id)}">
                Mark as completed
            </button>
        </article>
    `).join("");

    refreshIcons();
}

/* =====================================================
   8. VIRTUAL LABS
   ===================================================== */

function renderLabs() {
    const container = $("labsContainer");

    if (!container || !window.AnveshyaLabs) return;

    const labs = AnveshyaLabs.getAll();
    const stats = AnveshyaLabs.getStats();

    container.innerHTML = `
        <div class="content-card">
            <h3>Lab Progress</h3>
            <p>${stats.completed} of ${stats.total} activities completed</p>
            <p>${stats.percentage}% progress</p>
        </div>

        ${labs.map(lab => `
            <article class="content-card lab-card">
                <span class="eyebrow">${escapeHTML(lab.subject)}</span>
                <h3>${escapeHTML(lab.title)}</h3>
                <p>${escapeHTML(lab.description)}</p>
                <p>Level: ${escapeHTML(lab.level)}</p>
                <p>Duration: ${escapeHTML(lab.duration)}</p>

                <h4>Concepts</h4>
                <ul>
                    ${lab.concepts.map(concept =>
                        `<li>${escapeHTML(concept)}</li>`
                    ).join("")}
                </ul>

                <button class="primary-btn"
                    data-lab-start="${escapeHTML(lab.id)}">
                    Open Activity
                </button>
            </article>
        `).join("")}
    `;

    refreshIcons();
}

function openLab(id) {
    const result = AnveshyaLabs.start(id);

    if (!result.success) {
        notify(result.message);
        return;
    }

    const lab = result.experiment;

    const container = $("labsContainer");

    container.innerHTML = `
        <div class="content-card">
            <button class="secondary-btn" id="backToLabs">
                ← Back to Labs
            </button>

            <h2>${escapeHTML(lab.title)}</h2>
            <p>${escapeHTML(lab.description)}</p>

            <h3>Activity Instructions</h3>

            <ol>
                ${lab.instructions.map(step =>
                    `<li>${escapeHTML(step)}</li>`
                ).join("")}
            </ol>

            <p>
                This is a guided learning activity.
                Interactive scientific simulations can be added next.
            </p>

            <button class="primary-btn"
                data-lab-complete="${escapeHTML(lab.id)}">
                Mark Activity Complete
            </button>
        </div>
    `;

    refreshIcons();
}

/* =====================================================
   9. QUIZ ENGINE CONNECTION
   ===================================================== */

function getQuizQuestions() {
    const db = getDatabase();

    if (!db) return [];

    const questions = db.getQuestions(
        state.selectedClass,
        state.selectedSubject
    );

    // Convert database correctAnswer into quiz.js answer field.
    return questions.map(question => ({
        ...question,
        answer: question.correctAnswer
    }));
}

function renderQuizWelcome() {
    const container = $("quizContainer");

    if (!container) return;

    activeQuiz = false;

    container.innerHTML = `
        <div class="quiz-welcome">
            <h3>Ready to challenge yourself?</h3>
            <p>
                Class ${escapeHTML(state.selectedClass)}
                • ${escapeHTML(state.selectedSubject)}
            </p>
            <button class="primary-btn" id="startQuizBtn">
                Start Quiz
            </button>
        </div>
    `;
}

function startQuiz() {
    if (!window.AnveshyaQuiz) {
        notify("Quiz module not loaded.");
        return;
    }

    const questions = getQuizQuestions();

    if (!questions.length) {
        notify("No questions available for this class and subject yet.");
        return;
    }

    const firstQuestion = AnveshyaQuiz.start(questions, {
        title: `${state.selectedSubject} Quiz`,
        count: questions.length
    });

    if (!firstQuestion) {
        notify("Unable to start quiz.");
        return;
    }

    activeQuiz = true;
    renderCurrentQuestion(firstQuestion);
}

function renderCurrentQuestion(question) {
    const container = $("quizContainer");
    if (!container || !question) return;

    currentQuizQuestion = question;

    container.innerHTML = `
        <div class="quiz-question">
            <p>Question ${question.number} of ${question.total}</p>

            <div class="progress-track">
                <div class="progress-fill"
                    style="width:${question.progress}%"></div>
            </div>

            <h3>${escapeHTML(question.question)}</h3>

            <div class="quiz-options">
                ${question.options.map((option, index) => `
                    <button class="quiz-option"
                        data-quiz-answer="${index}">
                        ${escapeHTML(option)}
                    </button>
                `).join("")}
            </div>

            <p id="quizFeedback"></p>
        </div>
    `;
}

function submitQuizAnswer(index) {
    if (!activeQuiz) return;

    const result = AnveshyaQuiz.submitAnswer(index);

    if (!result) return;

    document.querySelectorAll("[data-quiz-answer]").forEach(button => {
        button.disabled = true;

        const answerIndex = Number(button.dataset.quizAnswer);

        if (answerIndex === result.correctIndex) {
            button.classList.add("correct");
        } else if (answerIndex === result.selectedIndex) {
            button.classList.add("incorrect");
        }
    });

    const feedback = $("quizFeedback");

    if (feedback) {
        feedback.textContent = result.correct
            ? "Correct answer! " + result.explanation
            : "Not quite. " + result.explanation;
    }

    if (result.finished) {
        const finalResult = AnveshyaQuiz.finish();

        if (finalResult) {
            state.xp += finalResult.xpEarned;
            state.quizHistory.push(finalResult);
            saveState();

            activeQuiz = false;

            setTimeout(() => renderQuizResult(finalResult), 1000);
        }

        return;
    }

    const nextButton = document.createElement("button");
    nextButton.className = "primary-btn";
    nextButton.textContent = "Next Question";

    nextButton.addEventListener("click", () => {
        renderCurrentQuestion(result.nextQuestion);
    });

    $("quizContainer").appendChild(nextButton);
}

function renderQuizResult(result) {
    const container = $("quizContainer");
    if (!container) return;

    container.innerHTML = `
        <div class="quiz-result">
            <h2>Quiz Completed!</h2>
            <h3>${result.percentage}%</h3>
            <p>Correct: ${result.correct} / ${result.total}</p>
            <p>Incorrect: ${result.incorrect}</p>
            <p>XP Earned: ${result.xpEarned}</p>

            <button class="primary-btn" id="restartQuizBtn">
                Try Again
            </button>
        </div>
    `;
}

/* =====================================================
   10. FLASHCARDS
   ===================================================== */

function buildFlashcards() {
    const db = getDatabase();
    const questions = db
        ? db.getQuestions(state.selectedClass, state.selectedSubject)
        : [];

    flashcards = questions.map(question => ({
        front: question.question,
        back: question.options?.[question.correctAnswer] || "Review the topic."
    }));

    if (!flashcards.length) {
        flashcards = [
            {
                front: "What is learning?",
                back: "Learning is the process of gaining knowledge and skills."
            },
            {
                front: "What is active recall?",
                back: "Active recall means remembering information without looking at the answer."
            }
        ];
    }

    state.flashcardIndex = Math.min(
        state.flashcardIndex,
        flashcards.length - 1
    );
}

function renderFlashcards() {
    buildFlashcards();

    const container = $("flashcard");
    if (!container) return;

    const card = flashcards[state.flashcardIndex];

    container.innerHTML = `
        <div class="flashcard-inner">
            <p class="eyebrow">
                ${flashcardFlipped ? "ANSWER" : "QUESTION"}
            </p>
            <h3>
                ${escapeHTML(
                    flashcardFlipped ? card.back : card.front
                )}
            </h3>
            <p>${state.flashcardIndex + 1} / ${flashcards.length}</p>
        </div>
    `;
}

function moveFlashcard(direction) {
    buildFlashcards();

    state.flashcardIndex =
        (state.flashcardIndex + direction + flashcards.length)
        % flashcards.length;

    flashcardFlipped = false;
    saveState();
    renderFlashcards();
}

function flipFlashcard() {
    flashcardFlipped = !flashcardFlipped;
    renderFlashcards();
}

/* =====================================================
   11. NOTES
   ===================================================== */

function renderNotes() {
    const container = $("notesContainer");
    if (!container) return;

    if (!state.notes.length) {
        container.innerHTML = `<p class="empty-state">No notes yet. Create your first note.</p>`;
        return;
    }

    container.innerHTML = state.notes.map(note => `
        <article class="content-card note-card">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.content)}</p>
            <small>${escapeHTML(note.date || "")}</small>

            <button class="danger-btn"
                data-delete-note="${escapeHTML(note.id)}">
                Delete
            </button>
        </article>
    `).join("");
}

function addNote(event) {
    event.preventDefault();

    const title = $("noteTitle")?.value.trim();
    const content = $("noteContent")?.value.trim();

    if (!title || !content) return;

    state.notes.unshift({
        id: makeId(),
        title,
        content,
        date: new Date().toLocaleDateString("en-IN")
    });

    saveState();
    $("noteForm").reset();
    renderNotes();
    notify("Note saved successfully.");
}

function deleteNote(id) {
    state.notes = state.notes.filter(note => note.id !== id);
    saveState();
    renderNotes();
    notify("Note deleted.");
}

/* =====================================================
   12. STUDY PLANNER
   ===================================================== */

function renderTasks() {
    const container = $("tasksContainer");
    if (!container) return;

    if (!state.tasks.length) {
        container.innerHTML = `<p class="empty-state">No tasks yet. Add your first task.</p>`;
        return;
    }

    container.innerHTML = state.tasks.map(task => `
        <div class="task-item">
            <label>
                <input type="checkbox"
                    data-task-toggle="${escapeHTML(task.id)}"
                    ${task.completed ? "checked" : ""}>
                <span>${escapeHTML(task.title)}</span>
            </label>

            <button class="danger-btn"
                data-delete-task="${escapeHTML(task.id)}">
                Delete
            </button>
        </div>
    `).join("");
}

function addTask(event) {
    event.preventDefault();

    const input = $("taskInput");
    const title = input?.value.trim();

    if (!title) return;

    state.tasks.push({
        id: makeId(),
        title,
        completed: false,
        createdAt: new Date().toISOString()
    });

    saveState();
    $("taskForm").reset();
    renderTasks();
    notify("Task added.");
}

function toggleTask(id) {
    const task = state.tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveState();
    renderTasks();
}

function deleteTask(id) {
    state.tasks = state.tasks.filter(task => task.id !== id);
    saveState();
    renderTasks();
}

/* =====================================================
   13. ANALYTICS
   ===================================================== */

function renderAnalytics() {
    const container = $("analyticsContainer");
    if (!container) return;

    const completed = state.tasks.filter(task => task.completed).length;
    const total = state.tasks.length;

    const taskRate = total
        ? Math.round((completed / total) * 100)
        : 0;

    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <h3>${state.xp}</h3>
                <p>Total XP</p>
            </div>

            <div class="stat-card">
                <h3>${state.studyMinutes}</h3>
                <p>Study Minutes</p>
            </div>

            <div class="stat-card">
                <h3>${state.lessons.length}</h3>
                <p>Lessons Completed</p>
            </div>

            <div class="stat-card">
                <h3>${taskRate}%</h3>
                <p>Task Completion</p>
            </div>
        </div>

        <div class="content-card">
            <h3>Study Progress</h3>
            <p>Daily goal: ${state.dailyGoal} minutes</p>
            <p>Recorded study time: ${state.studyMinutes} minutes</p>
            <p>Completed tasks: ${completed} / ${total}</p>
        </div>
    `;
}

/* =====================================================
   14. ACHIEVEMENTS
   ===================================================== */

function renderAchievements() {
    const container = $("achievementsContainer");
    if (!container) return;

    const achievements = [
        {
            title: "First Steps",
            description: "Complete your first lesson.",
            unlocked: state.lessons.length >= 1
        },
        {
            title: "Knowledge Seeker",
            description: "Complete five lessons.",
            unlocked: state.lessons.length >= 5
        },
        {
            title: "XP Explorer",
            description: "Earn 100 XP.",
            unlocked: state.xp >= 100
        },
        {
            title: "Task Champion",
            description: "Complete five study tasks.",
            unlocked: state.tasks.filter(task => task.completed).length >= 5
        }
    ];

    container.innerHTML = achievements.map(item => `
        <div class="content-card achievement-card">
            <h3>${item.unlocked ? "🏆" : "🔒"} ${item.title}</h3>
            <p>${item.description}</p>
            <strong>${item.unlocked ? "Unlocked" : "Locked"}</strong>
        </div>
    `).join("");
}

/* =====================================================
   15. CAREER EXPLORER
   ===================================================== */

function renderCareer() {
    const container = $("careerContainer");
    if (!container) return;

    const careers = [
        ["Technology", "Software Developer, AI Engineer, Data Scientist"],
        ["Science", "Researcher, Physicist, Biologist"],
        ["Medicine", "Doctor, Dentist, Healthcare Researcher"],
        ["Business", "Entrepreneur, Economist, Business Analyst"],
        ["Creative Arts", "Designer, Animator, Writer"],
        ["Engineering", "Civil, Mechanical, Electrical Engineer"]
    ];

    container.innerHTML = careers.map(([title, roles]) => `
        <div class="content-card career-card">
            <h3>${title}</h3>
            <p>${roles}</p>
        </div>
    `).join("");
}

/* =====================================================
   16. AI TUTOR INTERFACE
   ===================================================== */

function renderTutorSuggestions() {
    const container = $("tutorSuggestions");

    if (!container || !window.AnveshyaTutor) return;

    container.innerHTML = AnveshyaTutor.getSuggestions()
        .map(suggestion => `
            <button class="secondary-btn"
                data-tutor-suggestion="${escapeHTML(suggestion)}">
                ${escapeHTML(suggestion)}
            </button>
        `).join("");
}

function addTutorMessage(role, content) {
    const container = $("tutorMessages");
    if (!container) return;

    const message = document.createElement("div");

    message.className = role === "user"
        ? "message user-message"
        : "message assistant-message";

    message.textContent = content;

    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
}

function handleTutorMessage(message) {
    const result = AnveshyaTutor.sendMessage(message);

    if (!result.success) {
        notify(result.message);
        return;
    }

    addTutorMessage("user", message);

    addTutorMessage(
        "assistant",
        "Your question has been prepared. To receive an actual AI-generated explanation, ANVESHYA AI needs a secure AI backend connection. Your question is not being sent to an AI service yet."
    );

    AnveshyaTutor.saveConversation();
}

/* =====================================================
   17. EXPORT DATA
   ===================================================== */

function exportData() {
    const backup = {
        application: APP.name,
        exportedAt: new Date().toISOString(),
        appState: state,
        moduleData: window.AnveshyaStorage
            ? AnveshyaStorage.exportData()
            : {}
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "anveshya-ai-backup.json";
    link.click();

    URL.revokeObjectURL(url);

    notify("Your data backup has been downloaded.");
}

/* =====================================================
   18. RESET DATA
   ===================================================== */

function resetApplication() {
    const confirmed = confirm(
        "Are you sure you want to reset your ANVESHYA AI data? This cannot be undone."
    );

    if (!confirmed) return;

    localStorage.removeItem(APP.storageKey);

    if (window.AnveshyaStorage) {
        AnveshyaStorage.clearAll();
    }

    state = { ...initialState };
    applyTheme();
    saveState();
    renderPage("dashboard");

    notify("Application data reset.");
}

/* =====================================================
   19. EVENT LISTENERS
   ===================================================== */

function setupEventListeners() {

    // Navigation
    document.addEventListener("click", event => {
        const target = event.target;

        if (!(target instanceof Element)) return;

        const pageButton = target.closest("[data-page]");

        if (pageButton) {
            navigateTo(pageButton.dataset.page);
            return;
        }

        const lessonButton = target.closest("[data-complete-lesson]");

        if (lessonButton) {
            completeLesson(lessonButton.dataset.completeLesson);
            return;
        }

        const labButton = target.closest("[data-lab-start]");

        if (labButton) {
            openLab(labButton.dataset.labStart);
            return;
        }

        const labComplete = target.closest("[data-lab-complete]");

        if (labComplete) {
            AnveshyaLabs.complete(labComplete.dataset.labComplete);
            renderLabs();
            notify("Lab activity completed!");
            return;
        }

        const tutorSuggestion = target.closest("[data-tutor-suggestion]");

        if (tutorSuggestion) {
            handleTutorMessage(tutorSuggestion.dataset.tutorSuggestion);
            return;
        }

        const quizAnswer = target.closest("[data-quiz-answer]");

        if (quizAnswer) {
            submitQuizAnswer(Number(quizAnswer.dataset.quizAnswer));
            return;
        }

        const deleteNoteButton = target.closest("[data-delete-note]");

        if (deleteNoteButton) {
            deleteNote(deleteNoteButton.dataset.deleteNote);
            return;
        }

        const deleteTaskButton = target.closest("[data-delete-task]");

        if (deleteTaskButton) {
            deleteTask(deleteTaskButton.dataset.deleteTask);
            return;
        }

        if (target.closest("#backToLabs")) {
            renderLabs();
            return;
        }

        if (target.closest("#startQuizBtn")) {
            startQuiz();
            return;
        }

        if (target.closest("#restartQuizBtn")) {
            AnveshyaQuiz.reset();
            startQuiz();
        }
    });

    // Theme
    $("themeToggle")?.addEventListener("click", toggleTheme);
    $("settingsThemeToggle")?.addEventListener("click", toggleTheme);

    // Sidebar
    $("menuToggle")?.addEventListener("click", openSidebar);
    $("closeSidebar")?.addEventListener("click", closeSidebar);
    $("sidebarOverlay")?.addEventListener("click", closeSidebar);

    // Class and subject selection
    $("classSelector")?.addEventListener("change", event => {
        state.selectedClass = event.target.value;
        updateSubjectOptions();
        saveState();
        renderLearning();
    });

    $("subjectSelector")?.addEventListener("change", event => {
        state.selectedSubject = event.target.value;
        saveState();
        renderLearning();
    });

    // Notes
    $("noteForm")?.addEventListener("submit", addNote);

    // Planner
    $("taskForm")?.addEventListener("submit", addTask);

    $("tasksContainer")?.addEventListener("change", event => {
        const checkbox = event.target.closest("[data-task-toggle]");

        if (checkbox) {
            toggleTask(checkbox.dataset.taskToggle);
        }
    });

    // Flashcards
    $("prevFlashcard")?.addEventListener("click", () => moveFlashcard(-1));
    $("nextFlashcard")?.addEventListener("click", () => moveFlashcard(1));
    $("flipFlashcard")?.addEventListener("click", flipFlashcard);

    // Tutor
    $("tutorForm")?.addEventListener("submit", event => {
        event.preventDefault();

        const input = $("tutorInput");
        const message = input?.value.trim();

        if (!message) return;

        handleTutorMessage(message);
        input.value = "";
    });

    // Export and reset
    $("exportDataBtn")?.addEventListener("click", exportData);
    $("resetDataBtn")?.addEventListener("click", resetApplication);
}

/* =====================================================
   20. APPLICATION INITIALISATION
   ===================================================== */

function initialiseApp() {
    console.log("ANVESHYA AI Initialising...");

    setupEventListeners();

    // Restore class and subject
    if ($("classSelector")) {
        $("classSelector").value = state.selectedClass;
    }

    updateSubjectOptions();

    if ($("subjectSelector")) {
        $("subjectSelector").value = state.selectedSubject;
    }

    // Restore theme
    applyTheme();

    // Restore module data
    if (window.AnveshyaLabs) {
        AnveshyaLabs.loadProgress();
    }

    if (window.AnveshyaTutor) {
        AnveshyaTutor.loadConversation();
    }

    // Render initial page
    updateDashboard();
    renderPage(state.selectedPage);

    refreshIcons();

    console.log("ANVESHYA AI Ready!");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseApp);
} else {
    initialiseApp();
}

