/**
 * Rule: Check that commit messages follow Conventional Commits format.
 *
 * Conventional Commits: type(optional-scope)!: description
 * Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
 */
function check(commits, allowedTypes) {
    const errors = [];
    const conventionalPattern = /^(?<type>[a-z]+)(\((?<scope>[^)]*)\))?(?<breaking>!)?:\s*(?<description>.+)$/;

    for (const commit of commits) {
        const message = (commit.message || commit.commit?.message || '').split('\n')[0].trim();

        // Skip merge commits and revert commits
        if (/^Merge/.test(message) || /^Revert/.test(message)) {
            continue;
        }

        const match = message.match(conventionalPattern);
        if (!match) {
            const suggestion = `feat: ${message.substring(0, 50)}`;
            errors.push({
                type: 'conventional-commit',
                sha: commit.sha || '',
                message,
                rule: 'Must follow Conventional Commits format: type(optional-scope): description',
                fix: `Try: \`${suggestion}\``
            });
            continue;
        }

        const { type } = match.groups;
        if (!allowedTypes.includes(type)) {
            errors.push({
                type: 'invalid-type',
                sha: commit.sha || '',
                message,
                rule: `Commit type must be one of: ${allowedTypes.join(', ')}`,
                fix: `Replace "${type}" with one of: ${allowedTypes.join(', ')}`
            });
        }
    }

    return errors;
}

module.exports = { check };
