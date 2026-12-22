
/* ==========================================
   ANVESHYA AI - AI Tutor Module
   ========================================== */

const AnveshyaTutor = {

    name: "ANVESHYA AI Tutor",
    version: "1.0.0",

    conversation: [],

    // Default tutor settings
    settings: {
        language: "English",
        level: "Class 9",
        responseStyle: "Detailed",
        subject: "General"
    },

    // Update tutor settings
    updateSettings(newSettings = {}) {
        this.settings = {
            ...this.settings,
            ...newSettings
        };

        return this.settings;
    },

    // Create a message
    createMessage(role, content) {
        return {
            id: window.AnveshyaUtils
                ? AnveshyaUtils.generateId()
                : Date.now().toString(),

            role,
            content: String(content),
            timestamp: new Date().toISOString()
        };
    },

    // Add user message
    sendMessage(message) {
        const text = String(message || "").trim();

        if (!text) {
            return {
                success: false,
                message: "Please enter a question."
            };
        }

        const userMessage = this.createMessage(
            "user",
            text
        );

        this.conversation.push(userMessage);

        return {
            success: true,
            message: userMessage,
            prompt: this.buildPrompt(text)
        };
    },

    // Build AI tutor prompt
    buildPrompt(question) {
        return `
You are ${this.name}, an educational AI tutor.

STUDENT SETTINGS:
Class: ${this.settings.level}
Subject: ${this.settings.subject}
Language: ${this.settings.language}
Response Style: ${this.settings.responseStyle}

YOUR RESPONSIBILITIES:
1. Explain concepts in simple language.
2. Use step-by-step explanations.
3. Give relevant examples.
4. Help students understand, not just memorize.
5. Provide practice questions when useful.
6. Keep explanations appropriate for the student's class.
7. Be encouraging and educational.

STUDENT QUESTION:
${question}

Respond according to the student's settings.
        `.trim();
    },

    // Add AI response
    addResponse(response) {
        const aiMessage = this.createMessage(
            "assistant",
            response
        );

        this.conversation.push(aiMessage);

        return aiMessage;
    },

    // Get conversation
    getConversation() {
        return [...this.conversation];
    },

    // Clear conversation
    clearConversation() {
        this.conversation = [];
        return true;
    },

    // Get study suggestions
    getSuggestions() {
        return [
            "Explain a difficult concept",
            "Create short revision notes",
            "Give me practice questions",
            "Explain with real-life examples",
            "Prepare a study plan",
            "Test my understanding"
        ];
    },

    // Save conversation locally
    saveConversation() {
        if (window.AnveshyaStorage) {
            return AnveshyaStorage.save(
                "tutor_conversation",
                this.conversation
            );
        }

        return false;
    },

    // Load saved conversation
    loadConversation() {
        if (window.AnveshyaStorage) {
            const saved = AnveshyaStorage.get(
                "tutor_conversation",
                []
            );

            this.conversation = Array.isArray(saved)
                ? saved
                : [];
        }

        return this.conversation;
    },

    // Prepare conversation for an AI backend
    getBackendPayload(question) {
        return {
            message: String(question || "").trim(),
            prompt: this.buildPrompt(question),
            settings: { ...this.settings },
            history: this.conversation
        };
    }
};

// Load saved conversation
AnveshyaTutor.loadConversation();

// Make tutor available globally
window.AnveshyaTutor = AnveshyaTutor;
