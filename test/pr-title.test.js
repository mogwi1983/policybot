const { check } = require('../src/rules/pr-title');

describe('pr-title rule', () => {
    const allowedTypes = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'];

    test('passes for valid PR title', () => {
        const errors = check('feat: add login flow', allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('passes for valid PR title with scope', () => {
        const errors = check('fix(api): handle timeout errors', allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('fails for missing type prefix', () => {
        const errors = check('add login flow', allowedTypes);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('pr-title-format');
    });

    test('fails for invalid type', () => {
        const errors = check('wtf: this is wrong', allowedTypes);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('invalid-pr-title-type');
    });

    test('fails for empty PR title', () => {
        const errors = check('', allowedTypes);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('empty-pr-title');
    });

    test('passes for breaking change PR title', () => {
        const errors = check('feat!: rewrite entire module', allowedTypes);
        expect(errors).toHaveLength(0);
    });
});
