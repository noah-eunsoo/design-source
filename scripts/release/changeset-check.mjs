// npm run changeset:check — 패키지에 들어가는 내용을 바꿨는데 변경 기록이 없으면 실패한다
// 비교 기준: 환경 변수 CHANGESET_BASE, 없으면 origin/main
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, listPackages } from '../packages/list.mjs';
import { checkChangesets, tokenNames } from './changesets.mjs';

const git = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const at = (ref, file) => {
  try {
    return git('show', `${ref}:${file}`);
  } catch {
    return ''; // 그때는 없던 파일
  }
};

const target = process.env.CHANGESET_BASE || 'origin/main';
let base;
try {
  base = git('merge-base', target, 'HEAD').trim();
} catch {
  console.error(`✖ 비교할 기준(${target})이 없습니다. git fetch origin main 을 먼저 실행하세요`);
  process.exit(1);
}

// 커밋한 변경과 아직 커밋하지 않은 변경을 모두 본다
const lines = (text) => text.split('\n').filter(Boolean);
const changed = lines(git('diff', '--name-status', '--no-renames', base)).map((l) => l.split('\t'));
const untracked = lines(git('ls-files', '--others', '--exclude-standard')).map((f) => ['A', f]);
const all = [...changed, ...untracked];
const isChangeset = (file) => /^\.changeset\/(?!README\.md$)[^/]+\.md$/.test(file);

const packages = listPackages().map(({ dir, manifest }) => ({
  dir,
  name: manifest.name,
  manifest,
}));
const consumed = all.some(([status, file]) => status === 'D' && isChangeset(file));
const released = consumed
  ? packages
      .filter(({ dir, manifest }) => {
        const before = at(base, `${dir}/package.json`);
        return before && JSON.parse(before).version !== manifest.version;
      })
      .map(({ name }) => name)
  : [];

const css = 'registry/tokens/tokens.css';
const now = tokenNames(readFileSync(join(ROOT, css), 'utf8'));
const removedTokens = [...tokenNames(at(base, css))].filter((name) => !now.has(name));

const problems = checkChangesets({
  files: all.map(([, file]) => file),
  packages,
  added: all
    .filter(([status, file]) => status !== 'D' && isChangeset(file))
    .map(([, file]) => readFileSync(join(ROOT, file), 'utf8')),
  released,
  removedTokens,
});
if (problems.length) {
  for (const problem of problems) console.error(`✖ ${problem}`);
  console.error('\n변경 기록 쓰는 법: docs/releasing.md');
  process.exit(1);
}
console.log('✔ 바뀐 패키지에 변경 기록이 있습니다.');
