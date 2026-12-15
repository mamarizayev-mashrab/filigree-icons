/** Prints the CHANGELOG section for a version (default: package.json version), for release notes. */
import { readFileSync } from 'node:fs';

const version = process.argv[2]?.replace(/^v/, '') ?? JSON.parse(readFileSync('package.json', 'utf8')).version;
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const match = new RegExp(`^## ${version.replace(/\./g, '\\.')}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm').exec(changelog);

if (!match || !match[1].trim()) {
  console.error(`CHANGELOG.md has no section for ${version}`);
  process.exit(1);
}
console.log(match[1].trim());
