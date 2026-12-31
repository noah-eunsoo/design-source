// 패키지 소유자와 저장소 주소를 한 번에 바꾼다. 설명과 사람이 할 일: docs/moving.md
//
//   npm run rename-owner -- --owner <소유자> --repo <소유자>/<저장소>           바뀔 곳만 보여준다
//   npm run rename-owner -- --owner <소유자> --repo <소유자>/<저장소> --write   바꾸고 검사까지 한다
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, currentRepo, projectFiles } from './files.mjs';
import { checkTarget, isHistory, parseRepo, renameText } from './names.mjs';

const fail = (message) => {
  console.error(`✖ ${message}`);
  process.exit(1);
};
const run = (command, args) => execFileSync(command, args, { cwd: ROOT, stdio: 'inherit' });

const USAGE = '사용법: npm run rename-owner -- --owner <소유자> --repo <소유자>/<저장소> [--write]';
let values;
try {
  ({ values } = parseArgs({
    options: {
      owner: { type: 'string' },
      repo: { type: 'string' },
      write: { type: 'boolean', default: false },
      'skip-check': { type: 'boolean', default: false },
    },
  }));
} catch {
  fail(USAGE);
}
if (!values.owner || !values.repo) fail(USAGE);

const from = currentRepo();
let to;
try {
  to = parseRepo(values.repo);
} catch (error) {
  fail(error.message);
}
const wrong = checkTarget(values.owner, to);
if (wrong) fail(wrong);
if (from.owner === to.owner && from.repo === to.repo) fail('지금 이름과 같습니다');

// 다른 작업과 섞이면 되돌리기 어려우므로, 커밋하지 않은 변경이 있으면 바꾸지 않는다
if (values.write) {
  const status = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' });
  if (status) fail('커밋하지 않은 변경이 있습니다. 먼저 커밋하거나 되돌리세요');
}

console.log(`${from.owner}/${from.repo} → ${to.owner}/${to.repo}`);
console.log(`@${from.owner}/* → @${to.owner}/*\n`);
let total = 0;
for (const file of projectFiles()) {
  const path = join(ROOT, file);
  const { text, count } = renameText(readFileSync(path, 'utf8'), from, to, {
    scopeOnly: isHistory(file),
  });
  if (!count) continue;
  total += count;
  console.log(`  ${file} (${count}곳)`);
  if (values.write) writeFileSync(path, text);
}
console.log(`\n모두 ${total}곳. package-lock.json 은 npm install 이 다시 만듭니다.`);
if (!values.write) {
  console.log('아직 바꾸지 않았습니다. 바꾸려면 --write 를 붙이세요.');
  process.exit(0);
}

run('npm', ['install', '--no-audit', '--no-fund']);
run('npm', ['run', '-s', 'format']);
if (!values['skip-check']) run('npm', ['run', '-s', 'check']);

const left = projectFiles().filter(
  (file) =>
    renameText(readFileSync(join(ROOT, file), 'utf8'), from, to, { scopeOnly: isHistory(file) })
      .count,
);
if (left.length) fail(`옛 이름이 남아 있습니다: ${left.join(', ')}`);
console.log(
  '\n✔ 바꿨습니다. git diff 로 확인하고, docs/moving.md 의 "사람이 바꿔야 하는 곳"을 진행하세요.',
);
