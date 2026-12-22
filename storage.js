
/* ==========================================
   ANVESHYA AI - Storage Manager
   ========================================== */

const AnveshyaStorage = {

    PREFIX: "anveshya_ai_",

    // Save data
    save(key, value) {
        try {
            localStorage.setItem(
                this.PREFIX + key,
                JSON.stringify(value)
            );

            return true;
        } catch (error) {
            console.error("Storage save error:", error);
            return false;
        }
    },

    // Get data
    get(key, fallback = null) {
        try {
            const stored = localStorage.getItem(
                this.PREFIX + key
            );

            return stored === null
                ? fallback
                : JSON.parse(stored);

        } catch (error) {
            console.error("Storage read error:", error);
            return fallback;
        }
    },

    // Check if key exists
    exists(key) {
        return localStorage.getItem(
            this.PREFIX + key
        ) !== null;
    },

    // Delete specific data
    remove(key) {
        try {
            localStorage.removeItem(
                this.PREFIX + key
            );

            return true;
        } catch (error) {
            console.error("Storage delete error:", error);
            return false;
        }
    },

    // Clear all ANVESHYA AI data
    clearAll() {
        try {
            const keys = [];

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);

                if (key && key.startsWith(this.PREFIX)) {
                    keys.push(key);
                }
            }

            keys.forEach(key => localStorage.removeItem(key));

            return true;
        } catch (error) {
            console.error("Storage clear error:", error);
            return false;
        }
    },

    // Export user data
    exportData() {
        const data = {};

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);

            if (key && key.startsWith(this.PREFIX)) {
                data[key.replace(this.PREFIX, "")] =
                    this.get(key.replace(this.PREFIX, ""));
            }
        }

        return {
            application: "ANVESHYA AI",
            exportedAt: new Date().toISOString(),
            data
        };
    },

    // Import user data
    importData(backup) {
        try {
            if (
                !backup ||
                backup.application !== "ANVESHYA AI" ||
                !backup.data ||
                typeof backup.data !== "object" ||
                Array.isArray(backup.data)
            ) {
                return false;
            }

            for (const [key, value] of Object.entries(backup.data)) {
                if (typeof key !== "string") continue;

                if (value === undefined) continue;

                if (!this.save(key, value)) {
                    return false;
                }
            }

            return true;
        } catch (error) {
            console.error("Storage import error:", error);
            return false;
        }
    }
};

// Make storage available to other modules
window.AnveshyaStorage = AnveshyaStorage;
