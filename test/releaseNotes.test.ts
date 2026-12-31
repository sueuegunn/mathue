import {readFileSync} from 'node:fs';
import {describe, it, expect} from 'vitest';
import {extractReleaseNotes} from '../scripts/release-notes.mjs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('release notes', () => {
  const changelog = '# Changelog\r\n\r\n## 0.10.0\r\n\r\n- new\r\n\r\n### Fixed\r\n\r\n- bug\r\n\r\n## 0.1.0\r\n\r\n- old\r\n\r\n## 0.0.1\r\n';

  it('extracts only the section of the version', () => {
    expect(extractReleaseNotes(changelog, '0.10.0')).toBe('- new\n\n### Fixed\n\n- bug');
    expect(extractReleaseNotes(changelog, '0.1.0')).toBe('- old');
  });

  it('fails when the section is missing or empty', () => {
    expect(() => extractReleaseNotes(changelog, '0.1')).toThrow('no section');
    expect(() => extractReleaseNotes(changelog, '0.0.1')).toThrow('empty');
  });

  it('CHANGELOG.md has the current version', () => {
    const {version} = JSON.parse(read('../package.json'));
    expect(extractReleaseNotes(read('../CHANGELOG.md'), version)).not.toBe('');
  });
});
