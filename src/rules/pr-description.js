/**
 * Rule: Check that PR description meets minimum length and content requirements.
 */
function check(prBody, minLength) {
    const errors = [];

    if (minLength <= 0) {
        return errors; // Feature disabled
    }

    const body = (prBody || '').trim();
    if (body.length < minLength) {
        errors.push({
            type: 'pr-description-too-short',
            rule: `PR description must be at least ${minLength} characters`,
            current: `${body.length} characters`,
            fix: `Add ${minLength - body.length} more characters describing what this PR does and why`
        });
    }

    return errors;
}

module.exports = { check };
