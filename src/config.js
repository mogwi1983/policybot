const path = require('path');
const fs = require('fs');
const { getInput } = require('@actions/core');
const { context } = require('@actions/github');

/**
 * Load configuration from action inputs and optional repo config file.
 * Inputs take precedence over config file values.
 */
function loadConfig() {
    const configPath = getInput('config-path');
    let fileConfig = {};

    // Try to load repo-level config
    if (configPath) {
        try {
            const fullPath = path.resolve(process.env.GITHUB_WORKSPACE || '.', configPath);
            if (fs.existsSync(fullPath)) {
                const yamlContent = fs.readFileSync(fullPath, 'utf8');
                // Simple YAML-ish parser for common patterns
                fileConfig = parseSimpleConfig(yamlContent);
            }
        } catch (e) {
            // Config file is optional, silently continue
        }
    }

    return {
        checkCommits: (getInput('check-commits') || fileConfig.check_commits || 'true').toLowerCase() === 'true',
        checkPrTitle: (getInput('check-pr-title') || fileConfig.check_pr_title || 'true').toLowerCase() === 'true',
        minDescriptionLength: parseInt(getInput('min-description-length') || fileConfig.min_description_length || '0', 10),
        allowedTypes: (getInput('allowed-types') || fileConfig.allowed_types || 'feat,fix,docs,style,refactor,perf,test,build,ci,chore,revert')
            .split(',').map(t => t.trim()).filter(Boolean),
    };
}

/**
 * Parse a simple key: value config file (not full YAML — just what policybot.yml needs)
 */
function parseSimpleConfig(content) {
    const config = {};
    const lines = content.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('---')) continue;
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx === -1) continue;
        const key = trimmed.substring(0, colonIdx).trim();
        let value = trimmed.substring(colonIdx + 1).trim();
        // Remove quotes
        if ((value.startsWith("'") && value.endsWith("'")) ||
            (value.startsWith('"') && value.endsWith('"'))) {
            value = value.slice(1, -1);
        }
        config[key] = value;
    }
    return config;
}

module.exports = { loadConfig, parseSimpleConfig };
