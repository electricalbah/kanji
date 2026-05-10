// Configuration file for Kanji Quiz App
// This file can be dynamically generated or modified during deployment

window.APP_CONFIG = {
    // Backend API URL
    // Can be set via environment variable BACKEND_API_URL or will default to current hostname
    API_URL: window.BACKEND_API_URL || `${window.location.protocol}//${window.location.hostname}:5001/api`,

    // Other configurable settings
    API_PORT: window.BACKEND_API_PORT || '5001',

    // Build the full API URL
    getApiUrl: function() {
        // If full URL is provided (e.g., https://backend.electricalbah.us/api)
        if (window.BACKEND_API_URL) {
            return window.BACKEND_API_URL;
        }

        // If backend host is provided without port (e.g., backend.electricalbah.us)
        if (window.BACKEND_HOST) {
            const protocol = window.location.protocol; // Use same protocol as frontend
            return `${protocol}//${window.BACKEND_HOST}/api`;
        }

        // Default: use current hostname with port (matches protocol of frontend)
        const protocol = window.location.protocol; // http: or https:
        return `${protocol}//${window.location.hostname}:${this.API_PORT}/api`;
    }
};
