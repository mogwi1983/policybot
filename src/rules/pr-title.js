/**
 * Rule: Check that PR title follows Conventional Commits format.
 *
 * Same grammar as commit messages: type(optional-scope)!: description
 */
function check(prTitle, allowedTypes) {
    const errors = [];
    const conventionalPattern = /^(?<type>[a-z]+)(\((?<scope>[^)]*)\))?(?<breaking>!)?:\s*(?<description>.+)$/;

    if (!prTitle || prTitle.trim().length === 0) {
        errors.push({
            type: 'empty-pr-title',
            rule: 'PR title must not be empty',
            fix: 'Add a PR title following Conventional Commits format (e.g., `feat: add login flow`)'
        });
        return errors;
    }

    const match = prTitle.match(conventionalPattern);
    if (!match) {
        const suggestion = `feat: ${prTitle.substring(0, 50)}`;
        errors.push({
            type: 'pr-title-format',
            rule: 'PR title must follow Conventional Commits format: type(optional-scope): description',
            fix: `Try: \`${suggestion}\``
        });
        return errors;
    }

    const { type } = match.groups;
    if (!allowedTypes.includes(type)) {
        errors.push({
            type: 'invalid-pr-title-type',
            rule: `PR title type must be one of: ${allowedTypes.join(', ')}`,
            fix: `Replace "${type}" with one of: ${allowedTypes.join(', ')}`
        });
    }

    return errors;
}

module.exports = { check };
