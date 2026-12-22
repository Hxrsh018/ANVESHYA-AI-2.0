
/* =====================================
   ANVESHYA AI - Utility Functions
   ===================================== */

const AnveshyaUtils = {

    // Get HTML element safely
    getElement(id) {
        return document.getElementById(id);
    },

    // Generate unique ID
    generateId() {
        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2)
        );
    },

    // Escape HTML for safe display
    escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[char]
        );
    },

    // Format date
    formatDate(date = new Date()) {
        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(new Date(date));
    },

    // Format study time
    formatMinutes(minutes = 0) {
        const total = Math.max(0, Number(minutes) || 0);
        const hours = Math.floor(total / 60);
        const remaining = total % 60;

        return hours > 0
            ? `${hours}h ${remaining}m`
            : `${remaining}m`;
    },

    // Random item from array
    randomItem(items = []) {
        if (!Array.isArray(items) || !items.length) {
            return null;
        }

        return items[
            Math.floor(Math.random() * items.length)
        ];
    },

    // Clamp number within range
    clamp(value, min, max) {
        return Math.min(
            Math.max(Number(value) || 0, min),
            max
        );
    }
};

// Make utilities available to other modules
window.AnveshyaUtils = AnveshyaUtils;
