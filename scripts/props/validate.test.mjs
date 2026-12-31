// 일부러 틀린 props.json 이 "예상한 이유로" 실패하는지 확인한다 (npm run props:check 에서 함께 실행)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { validateProps } from './validate.mjs';

const button = JSON.parse(
  readFileSync(new URL('../../components/button/button.props.json', import.meta.url), 'utf8'),
);

test('button.props.json 은 통과한다', () => {
  assert.deepEqual(validateProps('button', button), []);
});

// [틀린 점, 올바른 Button 데이터를 망가뜨리는 방법, 나와야 하는 문제 하나]
const find = (d, name) => d.props.find((p) => p.name === name);
const cases = [
  [
    '필수 항목(targets) 누락',
    (d) => delete find(d, 'size').targets,
    'button.size: 필수 항목 "targets"',
  ],
  ['설명 누락', (d) => delete find(d, 'size').description, 'button.size: 필수 항목 "description"'],
  ['이름 누락', (d) => delete d.props[0].name, 'button.props[0]: 필수 항목 "name"'],
  ['항목 이름 오타', (d) => (find(d, 'size').defualt = 'md'), '정해지지 않은 항목 "defualt"'],
  ['없는 type', (d) => (find(d, 'label').type = 'number'), 'button.label.type: enum | boolean'],
  ['없는 targets', (d) => (find(d, 'size').targets = 'react'), 'button.size.targets: figma | code'],
  ['enum 에 values 없음', (d) => delete find(d, 'size').values, 'button.size: 필수 항목 "values"'],
  ['values 중복', (d) => find(d, 'size').values.push('sm'), 'button.size.values: 같은 값'],
  [
    'default 가 values 에 없음',
    (d) => (find(d, 'size').default = 'xl'),
    '"xl" 이(가) values 에 없습니다',
  ],
  [
    'boolean 기본값이 글자',
    (d) => (find(d, 'loading').default = 'false'),
    'button.loading.default: boolean',
  ],
  [
    'boolean 에 values',
    (d) => (find(d, 'loading').values = ['a', 'b']),
    'button.loading.values: 이 type',
  ],
  [
    'slot 기본값이 글자',
    (d) => (find(d, 'iconStart').default = 'plus'),
    'button.iconStart.default: null',
  ],
  [
    'React 식 이벤트 이름',
    (d) => (find(d, 'click').name = 'onClick'),
    'button.onClick.name: event 이름은 프레임워크 중립',
  ],
  [
    'event 가 Figma 대상',
    (d) => (find(d, 'click').targets = 'both'),
    'button.click.targets: "code"',
  ],
  ['이름 중복', (d) => (find(d, 'disabled').name = 'loading'), 'button.loading: 같은 이름'],
  ['이름이 camelCase 아님', (d) => (find(d, 'size').name = 'Size'), 'button.Size.name: 이름 형식'],
  ['폴더 이름과 다름', (d) => (d.component = 'btn'), 'button.component: 폴더 이름'],
  ['props 없음', (d) => delete d.props, 'button: 필수 항목 "props"'],
];
for (const [title, breakIt, expected] of cases) {
  test(`실패해야 함: ${title}`, () => {
    const data = structuredClone(button);
    breakIt(data);
    const problems = validateProps('button', data);
    // 엉뚱한 이유로 실패하지 않도록 문제가 하나인지까지 확인한다
    assert.equal(problems.length, 1, `문제가 1개여야 합니다:\n${problems.join('\n')}`);
    assert.ok(problems[0].includes(expected), `예상: ${expected}\n실제: ${problems[0]}`);
  });
}
