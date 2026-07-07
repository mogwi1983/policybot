const { check } = require('../src/rules/conventional-commits');

describe('conventional-commits rule', () => {
    const allowedTypes = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'];

    test('passes for valid conventional commit', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'feat: add login flow' } },
            { sha: 'abc124', commit: { message: 'fix(api): handle null response' } },
            { sha: 'abc125', commit: { message: 'docs(readme): update installation guide' } },
            { sha: 'abc126', commit: { message: 'feat!: breaking change' } },
            { sha: 'abc127', commit: { message: 'fix(core)!: major refactor' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('fails for missing type prefix', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'add login flow' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('conventional-commit');
    });

    test('fails for invalid type', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'wtf: this is wrong' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(1);
        expect(errors[0].type).toBe('invalid-type');
    });

    test('skips merge commits', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'Merge branch main into feature' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('skips revert commits', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'Revert "feat: add login flow"' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('handles scope with breaking change', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'feat(auth)!: rewrite auth module' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('handles multiline commit messages', () => {
        const commits = [
            { sha: 'abc123', commit: { message: 'feat: add login flow\n\nThis is the body\nwith multiple lines' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(0);
    });

    test('handles empty commit message', () => {
        const commits = [
            { sha: 'abc123', commit: { message: '' } },
        ];
        const errors = check(commits, allowedTypes);
        expect(errors).toHaveLength(1);
    });
});
