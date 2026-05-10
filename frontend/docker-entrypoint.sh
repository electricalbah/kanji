#!/bin/sh

# Docker entrypoint script to inject environment variables into config.js

CONFIG_FILE="/usr/share/nginx/html/config.js"

# Check if any backend configuration is provided
if [ ! -z "$BACKEND_API_URL" ] || [ ! -z "$BACKEND_HOST" ]; then
    echo "Generating config.js with environment variables..."

    if [ ! -z "$BACKEND_API_URL" ]; then
        echo "  BACKEND_API_URL: $BACKEND_API_URL"
    fi

    if [ ! -z "$BACKEND_HOST" ]; then
        echo "  BACKEND_HOST: $BACKEND_HOST"
    fi

    cat > $CONFIG_FILE << EOF
// Configuration file for Kanji Quiz App
// Auto-generated from environment variables

window.BACKEND_API_URL = '${BACKEND_API_URL}';
window.BACKEND_HOST = '${BACKEND_HOST}';
window.BACKEND_API_PORT = '${BACKEND_API_PORT:-5001}';

window.APP_CONFIG = {
    API_URL: window.BACKEND_API_URL || window.BACKEND_HOST || \`\${window.location.protocol}//\${window.location.hostname}:\${window.BACKEND_API_PORT}/api\`,
    API_PORT: window.BACKEND_API_PORT || '5001',
    getApiUrl: function() {
        // If full URL is provided (e.g., https://backend.electricalbah.us/api)
        if (window.BACKEND_API_URL) {
            return window.BACKEND_API_URL;
        }

        // If backend host is provided without port (e.g., backend.electricalbah.us)
        if (window.BACKEND_HOST) {
            const protocol = window.location.protocol; // Use same protocol as frontend
            return \`\${protocol}//\${window.BACKEND_HOST}/api\`;
        }

        // Default: use current hostname with port (matches protocol of frontend)
        const protocol = window.location.protocol; // http: or https:
        return \`\${protocol}//\${window.location.hostname}:\${this.API_PORT}/api\`;
    }
};
EOF
else
    echo "Using default config (auto-detect backend URL)"
fi

# Execute the main command
exec "$@"
