
/* ==========================================
   ANVESHYA AI - Virtual Labs Engine
   ========================================== */

const AnveshyaLabs = {

    experiments: [
        {
            id: "physics-motion",
            title: "Motion Explorer",
            subject: "Physics",
            category: "Motion",
            level: "Beginner",
            description: "Explore distance, speed and time.",
            duration: "10 minutes",
            concepts: [
                "Distance",
                "Speed",
                "Time",
                "Uniform motion"
            ],
            instructions: [
                "Choose a distance.",
                "Choose a time interval.",
                "Calculate the speed.",
                "Observe how speed changes."
            ]
        },
        {
            id: "physics-gravity",
            title: "Gravity Explorer",
            subject: "Physics",
            category: "Force",
            level: "Beginner",
            description: "Understand how gravity affects objects.",
            duration: "10 minutes",
            concepts: [
                "Gravity",
                "Acceleration",
                "Free fall"
            ],
            instructions: [
                "Select an object.",
                "Observe its motion under gravity.",
                "Compare the observations.",
                "Learn about gravitational acceleration."
            ]
        },
        {
            id: "chemistry-ph",
            title: "Acid and Base Explorer",
            subject: "Chemistry",
            category: "Chemical Science",
            level: "Beginner",
            description: "Learn about acids, bases and pH.",
            duration: "12 minutes",
            concepts: [
                "Acids",
                "Bases",
                "pH scale",
                "Indicators"
            ],
            instructions: [
                "Select a sample from the virtual list.",
                "Observe its displayed pH value.",
                "Identify whether it is acidic, neutral or basic.",
                "Review the concept."
            ]
        },
        {
            id: "biology-cell",
            title: "Cell Explorer",
            subject: "Biology",
            category: "Life Science",
            level: "Beginner",
            description: "Explore the structure of a cell.",
            duration: "10 minutes",
            concepts: [
                "Cell membrane",
                "Nucleus",
                "Cytoplasm",
                "Organelles"
            ],
            instructions: [
                "Explore the cell components.",
                "Select an organelle.",
                "Read its function.",
                "Review the cell structure."
            ]
        }
    ],

    completed: [],

    // Get all experiments
    getAll() {
        return this.experiments.map(item => ({ ...item }));
    },

    // Get experiments by subject
    getBySubject(subject) {
        return this.experiments.filter(
            item =>
                item.subject.toLowerCase() ===
                String(subject).toLowerCase()
        );
    },

    // Find experiment by ID
    getById(id) {
        return this.experiments.find(
            item => item.id === id
        ) || null;
    },

    // Search experiments
    search(query) {
        const term = String(query || "").toLowerCase().trim();

        if (!term) return this.getAll();

        return this.experiments.filter(item =>
            item.title.toLowerCase().includes(term) ||
            item.subject.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term) ||
            item.concepts.some(concept =>
                concept.toLowerCase().includes(term)
            )
        );
    },

    // Start an experiment
    start(id) {
        const experiment = this.getById(id);

        if (!experiment) {
            return {
                success: false,
                message: "Experiment not found."
            };
        }

        return {
            success: true,
            experiment,
            message: "Experiment opened successfully."
        };
    },

    // Mark experiment as completed
    complete(id) {
        const experiment = this.getById(id);

        if (!experiment) return false;

        if (!this.completed.includes(id)) {
            this.completed.push(id);
            this.saveProgress();
        }

        return true;
    },

    // Save progress
    saveProgress() {
        if (window.AnveshyaStorage) {
            AnveshyaStorage.save(
                "completed_labs",
                this.completed
            );
        }
    },

    // Load progress
    loadProgress() {
        if (window.AnveshyaStorage) {
            const saved =
                AnveshyaStorage.get("completed_labs", []);

            this.completed = Array.isArray(saved)
                ? saved.filter(id =>
                    this.experiments.some(item => item.id === id)
                )
                : [];
        }

        return this.completed;
    },

    // Get progress statistics
    getStats() {
        const total = this.experiments.length;
        const completed = this.completed.length;

        return {
            total,
            completed,
            remaining: total - completed,
            percentage: total
                ? Math.round((completed / total) * 100)
                : 0
        };
    }
};

// Load saved progress
AnveshyaLabs.loadProgress();

// Make available globally
window.AnveshyaLabs = AnveshyaLabs;
