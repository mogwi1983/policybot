const { parseSimpleConfig } = require('../src/config');

describe('config parser', () => {
    test('parses simple key-value config', () => {
        const yaml = `
            check_commits: true
            check_pr_title: false
            min_description_length: 50
            allowed_types: feat,fix,docs
        `;
        const config = parseSimpleConfig(yaml);
        expect(config.check_commits).toBe('true');
        expect(config.check_pr_title).toBe('false');
        expect(config.min_description_length).toBe('50');
        expect(config.allowed_types).toBe('feat,fix,docs');
    });

    test('ignores comments', () => {
        const yaml = '# This is a comment\ncheck_commits: true';
        const config = parseSimpleConfig(yaml);
        expect(config.check_commits).toBe('true');
        expect(Object.keys(config)).toHaveLength(1);
    });

    test('handles quoted values', () => {
        const yaml = 'allowed_types: "feat,fix"';
        const config = parseSimpleConfig(yaml);
        expect(config.allowed_types).toBe('feat,fix');
    });

    test('returns empty object for empty input', () => {
        const config = parseSimpleConfig('');
               expect(config).toEqual({});
    });
});
