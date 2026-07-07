/**
 * PolicyBot - Commit Convention Enforcer
 *
 * Main entrypoint for the GitHub Action.
 * Loads config, runs all enabled rules, reports results.
 */
const core = require('@actions/core');
const github = require('@actions/github');
const { loadConfig } = require('./config');
const conventionalCommits = require('./rules/conventional-commits');
const prTitleRule = require('./rules/pr-title');
const prDescriptionRule = require('./rules/pr-description');

async function run() {
    try {
        const config = loadConfig();
        const { context } = github;

        // Only run on pull requests
        if (!context.payload.pull_request) {
            core.setFailed('PolicyBot only runs on pull request events');
            return;
        }

        const pr = context.payload.pull_request;
        const octokit = github.getOctokit(core.getInput('github-token'));
        const owner = context.repo.owner;
        const repo = context.repo.repo;
        const prNumber = pr.number;
        const prTitle = pr.title;
        const prBody = pr.body || '';
        let allErrors = [];

        // Check PR title
        if (config.checkPrTitle) {
            core.info('🔍 Checking PR title...');
            const titleErrors = prTitleRule.check(prTitle, config.allowedTypes);
            allErrors = allErrors.concat(titleErrors);
        }

        // Check PR description
        if (config.minDescriptionLength > 0) {
            core.info('🔍 Checking PR description...');
            const descErrors = prDescriptionRule.check(prBody, config.minDescriptionLength);
            allErrors = allErrors.concat(descErrors);
        }

        // Check commit messages
        if (config.checkCommits) {
            core.info('🔍 Checking commit messages...');
            try {
                const { data: commits } = await octokit.rest.pulls.listCommits({
                    owner,
                    repo,
                    pull_number: prNumber,
                });
                const commitErrors = conventionalCommits.check(commits, config.allowedTypes);
                allErrors = allErrors.concat(commitErrors);
            } catch (err) {
                core.warning(`Could not list commits: ${err.message}`);
            }
        }

        // Report results
        if (allErrors.length === 0) {
            core.info('✅ All checks passed!');
            return;
        }

        // Build summary report
        let summary = '## PolicyBot Report\n\n';
        summary += `Found **${allErrors.length}** issue(s) to address:\n\n`;

        for (const err of allErrors) {
            summary += `### ❌ ${err.rule}\n\n`;
            if (err.message) {
                summary += `**Message:** \`${err.message}\`\n\n`;
            }
            if (err.current) {
                summary += `**Current:** ${err.current}\n\n`;
            }
            if (err.fix) {
                summary += `💡 ${err.fix}\n\n`;
            }
            summary += '---\n\n';
        }

        await core.summary
            .addRaw(summary)
            .write();

        // Set failed status
        const errorMessages = allErrors.map(e => `- ${e.rule}`).join('\n');
        core.setFailed(`${allErrors.length} policy violation(s) found:\n${errorMessages}`);

    } catch (error) {
        core.setFailed(error.message);
    }
}

run();
