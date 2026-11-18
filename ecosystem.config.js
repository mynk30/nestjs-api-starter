
const fs = require('fs');
const path = require('path');

// Helper to parse .env files directly into an object
function loadEnv(filename) {
    const filePath = path.resolve(__dirname, filename);

    if (!fs.existsSync(filePath)) return {};

    const content = fs.readFileSync(filePath, 'utf-8');
    const env = {};

    for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();

        if (!trimmed || trimmed.startsWith('#')) continue;

        const idx = trimmed.indexOf('=');

        if (idx > -1) {
            const key = trimmed.slice(0, idx).trim();
            let val = trimmed.slice(idx + 1).trim();

            if (
                (val.startsWith('"') && val.endsWith('"')) ||
                (val.startsWith("'") && val.endsWith("'"))
            ) {
                val = val.slice(1, -1);
            }

            env[key] = val;
        }
    }

    return env;
}

const isProduction = process.argv.includes('production');

const devEnv = loadEnv('.env.development');
const prodEnv = loadEnv('.env.production');

const noColorEnv = {
    FORCE_COLOR: '0',
    NO_COLOR: '1',
};

module.exports = {
    apps: [
        {
            name: 'api',

            // Application entry point
            script: isProduction
                ? 'dist/main.js'
                : 'node_modules/ts-node/dist/bin.js',

            args: isProduction ? '' : 'src/main.ts',

            // Watch configuration
            watch: isProduction ? false : ['src'],

            watch_delay: 1000,

            ignore_watch: [
                'node_modules',
                'logs',
                'documentation',
                'dist',
            ],

            autorestart: true,

            // Logging configuration
            log_file: isProduction
                ? './logs/prod.log'
                : './logs/dev.log',

            merge_logs: true,
            time: isProduction,

            // Default environment
            env: {
                NODE_ENV: 'development',
                PORT: 3010,
                ...noColorEnv,
                ...devEnv,
            },

            // Development environment
            env_development: {
                NODE_ENV: 'development',
                PORT: 3010,
                ...noColorEnv,
                ...devEnv,
            },

            // Production environment
            env_production: {
                NODE_ENV: 'production',
                PORT: 3010,
                ...noColorEnv,
                ...prodEnv,
            },
        },
    ],
};
