// Prints the section of the given version in CHANGELOG.md.
// Usage: node scripts/release-notes.mjs 0.2.0
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function extractReleaseNotes(changelog, version) {
  const lines = changelog.split(/\r?\n/);
  const start = lines.indexOf(`## ${version}`);
  if (start < 0) {
    throw new Error(`CHANGELOG.md has no section "## ${version}"`);
  }
  const length = lines.slice(start + 1).findIndex((line) => line.startsWith('## '));
  const end = length < 0 ? lines.length : start + 1 + length;
  const notes = lines.slice(start + 1, end).join('\n').trim();
  if (notes === '') {
    throw new Error(`The section "## ${version}" in CHANGELOG.md is empty`);
  }
  return notes;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  console.log(extractReleaseNotes(changelog, process.argv[2]));
}
