const { check } = require('../src/rules/pr-description');

describe('pr-description rule', () => {
    test('passes when min length is 0 (disabled)', () => {
        const errors = check('', 0);
        expect(errors).toHaveLength(0);
    });

    test('passes when description meets minimum length', () => {
        const errors = check('This is a sufficiently long PR description that explains what the change does and why.', 30);
        expect(errors).toHaveLength(0);
    });

    test('fails when description is too short', () => {
        const errors = check('Short', 30);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('pr-description-too-short');
    });

    test('handles null/undefined body', () => {
        const errors = check(null, 30);
        expect(errors).toHaveLength(1);
    });
});
