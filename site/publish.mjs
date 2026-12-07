// Replaces the gh-pages branch with one commit that holds the built site. Run it with: npm run publish
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const git = (cwd, ...args) => execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

const remote = git(here, 'remote', 'get-url', 'origin');
const repo = remote.match(/github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1];
execFileSync(process.execPath, [path.join(here, 'build.mjs')], { stdio: 'inherit', env: { ...process.env, ...(repo && { GITHUB_REPOSITORY: repo }) } });

const work = mkdtempSync(path.join(tmpdir(), 'fabric-workshop-pages-'));
try {
  cpSync(path.join(here, 'dist'), work, { recursive: true });
  writeFileSync(path.join(work, '.nojekyll'), '');
  git(work, 'init', '-q', '-b', 'gh-pages');
  git(work, 'add', '-A');
  git(work, 'commit', '-q', '-m', process.env.PUBLISH_MESSAGE || 'Publish the workshop site');
  git(work, 'push', '-q', '--force', remote, 'gh-pages');
  console.log(`Published the site to the gh-pages branch of ${remote}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
