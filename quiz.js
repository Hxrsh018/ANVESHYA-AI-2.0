
/* ==========================================
   ANVESHYA AI - Quiz Engine
   ========================================== */

const AnveshyaQuiz = {

    currentQuiz: null,
    currentQuestion: 0,
    score: 0,
    answers: [],
    finished: false,

    // Start a quiz
    start(questions, options = {}) {
        if (!Array.isArray(questions) || questions.length === 0) {
            console.error("No quiz questions available.");
            return false;
        }

        const validQuestions = questions.filter(question =>
            question &&
            typeof question.question === "string" &&
            Array.isArray(question.options) &&
            question.options.length >= 2 &&
            Number.isInteger(question.answer) &&
            question.answer >= 0 &&
            question.answer < question.options.length
        );

        if (!validQuestions.length) {
            console.error("No valid quiz questions found.");
            return false;
        }

        const requestedCount = Number(options.count) || validQuestions.length;
        const count = Math.max(1, Math.min(requestedCount, validQuestions.length));

        const selected = [...validQuestions]
            .sort(() => Math.random() - 0.5)
            .slice(0, count);

        this.currentQuiz = {
            title: options.title || "ANVESHYA AI Quiz",
            questions: selected,
            startedAt: Date.now()
        };

        this.currentQuestion = 0;
        this.score = 0;
        this.answers = [];
        this.finished = false;

        return this.getQuestion();
    },

    // Get current question
    getQuestion() {
        if (!this.currentQuiz || this.finished) {
            return null;
        }

        const question =
            this.currentQuiz.questions[this.currentQuestion];

        if (!question) return null;

        return {
            number: this.currentQuestion + 1,
            total: this.currentQuiz.questions.length,
            question: question.question,
            options: [...question.options],
            explanation: question.explanation || "",
            progress:
                ((this.currentQuestion + 1) /
                this.currentQuiz.questions.length) * 100
        };
    },

    // Submit an answer
    submitAnswer(selectedIndex) {
        if (!this.currentQuiz || this.finished) {
            return null;
        }

        const question =
            this.currentQuiz.questions[this.currentQuestion];

        if (
            !Number.isInteger(selectedIndex) ||
            selectedIndex < 0 ||
            selectedIndex >= question.options.length
        ) {
            return null;
        }

        const correct = selectedIndex === question.answer;

        if (correct) {
            this.score++;
        }

        const result = {
            question: question.question,
            selectedIndex,
            correctIndex: question.answer,
            correct,
            explanation: question.explanation || ""
        };

        this.answers.push(result);
        this.currentQuestion++;

        return {
            ...result,
            finished: this.currentQuestion >=
                this.currentQuiz.questions.length,
            nextQuestion: this.currentQuestion <
                this.currentQuiz.questions.length
                ? this.getQuestion()
                : null
        };
    },

    // Finish quiz and calculate results
    finish() {
        if (!this.currentQuiz || this.finished) {
            return null;
        }

        this.finished = true;

        const total = this.currentQuiz.questions.length;
        const percentage = Math.round((this.score / total) * 100);
        const xpEarned = this.score * 10;
        const duration = Math.round(
            (Date.now() - this.currentQuiz.startedAt) / 1000
        );

        const result = {
            title: this.currentQuiz.title,
            total,
            correct: this.score,
            incorrect: total - this.score,
            percentage,
            xpEarned,
            duration,
            answers: [...this.answers],
            completedAt: new Date().toISOString()
        };

        // Save quiz history
        if (window.AnveshyaStorage) {
            const history =
                AnveshyaStorage.get("quiz_history", []);

            AnveshyaStorage.save("quiz_history", [
                ...history,
                result
            ]);
        }

        // Update XP in the existing application state
        try {
            const appState = JSON.parse(
                localStorage.getItem("anveshya_app_v1") || "{}"
            );

            appState.xp =
                (Number(appState.xp) || 0) + xpEarned;

            localStorage.setItem(
                "anveshya_app_v1",
                JSON.stringify(appState)
            );
        } catch (error) {
            console.error("XP update error:", error);
        }

        return result;
    },

    // Reset quiz
    reset() {
        this.currentQuiz = null;
        this.currentQuestion = 0;
        this.score = 0;
        this.answers = [];
        this.finished = false;
    },

    // Get previous quiz history
    getHistory() {
        if (window.AnveshyaStorage) {
            return AnveshyaStorage.get("quiz_history", []);
        }

        return [];
    }
};

// Make quiz engine available globally
window.AnveshyaQuiz = AnveshyaQuiz;
