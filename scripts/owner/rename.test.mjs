// 소유자 변경 스크립트 확인 (npm run packages:check 에서 함께 실행). 파일은 바꾸지 않는다.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { listPackages } from '../packages/list.mjs';
import { ROOT, currentRepo, projectFiles } from './files.mjs';
import { checkTarget, isHistory, parseRepo, renameText } from './names.mjs';

const from = { owner: 'old-team', repo: 'kit' };
const to = { owner: 'acme', repo: 'design' };
const change = (text, options) => renameText(text, from, to, options).text;

test('이름을 종류에 맞게 바꾼다', () => {
  assert.equal(change('@old-team/react-button'), '@acme/react-button');
  assert.equal(change('@old-team/kit'), '@acme/kit', '저장소와 이름이 같은 패키지는 이름을 지킨다');
  assert.equal(
    change('git+https://github.com/old-team/kit.git'),
    'git+https://github.com/acme/design.git',
  );
  assert.equal(change('add old-team/kit/button'), 'add acme/design/button');
  assert.equal(change('`@old-team`과 github.com/old-team'), '`@acme`과 github.com/acme');
});

test('비슷하지만 다른 이름은 건드리지 않는다', () => {
  for (const text of ['old-team2/kit', 'my-old-team', 'old-team-x', '@old-teams/a', 'kit'])
    assert.equal(change(text), text);
  assert.equal(change('old-team/kit-pilot'), 'acme/kit-pilot', '다른 저장소는 소유자만 바뀐다');
});

test('변경 이력은 패키지 이름만 바꾸고 옛 저장소 링크는 남긴다', () => {
  const log = '# @old-team/tokens\nhttps://github.com/old-team/kit/pull/3';
  assert.equal(
    change(log, { scopeOnly: true }),
    '# @acme/tokens\nhttps://github.com/old-team/kit/pull/3',
  );
});

test('잘못된 대상은 거절한다', () => {
  assert.match(checkTarget('acme', { owner: 'other', repo: 'x' }), /소유자가 같아야/);
  assert.match(checkTarget('Acme', { owner: 'Acme', repo: 'x' }), /소문자/);
  assert.equal(checkTarget('acme', { owner: 'acme', repo: 'x' }), null);
  assert.throws(() => parseRepo('acme'), /<소유자>\/<이름>/);
});

test('이 저장소를 바꾸면 옛 이름이 남지 않는다', () => {
  const now = currentRepo();
  const target = { owner: 'zz-check-owner', repo: 'zz-check-repo' };
  let changed = 0;
  for (const file of projectFiles()) {
    const { text, count } = renameText(readFileSync(join(ROOT, file), 'utf8'), now, target);
    changed += count;
    // 소유자 이름이 어떤 형태로든 남으면, 규칙이 모르는 곳에 이름이 있다는 뜻이다
    if (!isHistory(file))
      assert.ok(
        !text.toLowerCase().includes(now.owner.toLowerCase()),
        `옛 이름이 남습니다: ${file}`,
      );
  }
  assert.ok(changed > 0);
});

test('배포하는 패키지의 소유자와 저장소가 루트 package.json 과 같다', () => {
  const now = currentRepo();
  for (const { dir, manifest } of listPackages()) {
    assert.ok(manifest.name.startsWith(`@${now.owner}/`), manifest.name);
    assert.deepEqual(parseRepo(manifest.repository.url), now, manifest.name);
    assert.equal(manifest.repository.directory, dir, manifest.name);
  }
});
