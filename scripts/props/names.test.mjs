// 속성 이름 규칙을 어긴 예시가 "예상한 이유로" 실패하는지 확인한다 (npm run props:check 에서 함께 실행)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateNames } from './names.mjs';

const size = { name: 'size', type: 'enum', targets: 'both' };
const click = { name: 'click', type: 'event', targets: 'code' };
const names = [
  { name: 'size', group: '모양', meaning: '크기' },
  { name: 'click', group: '동작', meaning: '눌렀을 때', only: '그림으로 나타낼 수 없다' },
];
const run = (props, list = names) => validateNames([['a', { props }]], list);

test('등록한 이름만 쓰면 통과한다', () => assert.deepEqual(run([size, click]), []));

const cases = [
  ['등록하지 않은 이름', () => run([size, click, { ...size, name: 'scale' }]), '처음 쓰는 이름'],
  [
    '같은 이름, 다른 타입',
    () =>
      validateNames(
        [
          ['a', { props: [size, click] }],
          ['b', { props: [{ ...size, type: 'string' }] }],
        ],
        names,
      ),
    '타입이 다릅니다 (enum, string)',
  ],
  ['한쪽에만 있는 이유 없음', () => run([{ ...size, targets: 'code' }, click]), '이유(only)'],
  ['쓰지 않는 이름', () => run([size]), 'click을(를) 쓰는 컴포넌트가 없습니다'],
];
for (const [title, problems, expected] of cases)
  test(`실패해야 함: ${title}`, () => {
    const found = problems();
    assert.equal(found.length, 1, found.join('\n'));
    assert.ok(found[0].includes(expected), found[0]);
  });
