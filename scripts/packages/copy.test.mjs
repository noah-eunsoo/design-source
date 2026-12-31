// 이름을 바꿔 복사하는 명령(packages/react-ui/bin)을 서비스처럼 실행해 본다. 먼저 npm run build
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { ROOT, filesIn, listComponents } from './list.mjs';

const APP = join(ROOT, 'node_modules/.cache/copy-test'); // react 와 타입을 찾을 수 있게 저장소 안에 둔다
const LOCAL = join(APP, 'src/design-system/local');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'packages/react-ui/package.json'))).version;
const REASON = ['--reason', '검사', '--issue', 'https://example.com/issues/1'];
const pascal = (name) => name.replace(/(?:^|-)(\w)/g, (_, letter) => letter.toUpperCase());

const copy = (...args) =>
  spawnSync(process.execPath, [join(ROOT, 'packages/react-ui/bin/react-ui.mjs'), 'copy', ...args], {
    cwd: APP,
    encoding: 'utf8',
  });

before(() => {
  rmSync(APP, { recursive: true, force: true });
  mkdirSync(APP, { recursive: true });
  writeFileSync(join(APP, 'package.json'), '{ "type": "module" }');
});
after(() => rmSync(APP, { recursive: true, force: true }));

test('모든 컴포넌트를 두 가지 이름으로 복사하면 옛 이름이 남지 않고 타입이 맞다', () => {
  const imports = [];
  for (const component of listComponents()) {
    const old = pascal(component);
    // 앞에 붙인 이름과, 옛 이름으로 시작하는 이름(ButtonExtra)
    for (const name of [`Service${old}`, `${old}Extra`]) {
      const folder = name.startsWith('Service') ? `service-${component}` : `${component}-extra`;
      const { status, stderr } = copy(component, name, ...REASON);
      assert.equal(status, 0, `${component}: ${stderr}`);
      const dir = join(LOCAL, folder);
      const files = filesIn(dir);
      assert.equal(files.length, filesIn(join(ROOT, 'packages/react-ui/src', component)).length);
      for (const file of files) {
        const text = readFileSync(join(dir, file), 'utf8');
        assert.match(text, new RegExp(`^/\\*\\*\\n \\* 원본: \\S+@${VERSION} ${old}\\n`), file);
        const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
        assert.doesNotMatch(code, /data-ds=|\.gen'/, `${folder}/${file}`);
        const left = new RegExp(
          `(?<![A-Za-z])(get|create)?${old}(?!HTMLAttributes|Extra)(?![a-z])`,
        );
        assert.doesNotMatch(code, left, `${folder}/${file} 에 옛 이름이 남았습니다`);
      }
      assert.match(readFileSync(join(dir, `${name}.tsx`), 'utf8'), /data-ds-local="/);
      imports.push(`import { ${name} } from './design-system/local/${folder}';\nvoid ${name};`);
    }
  }
  writeFileSync(join(APP, 'src/main.ts'), imports.join('\n'));
  writeFileSync(
    join(APP, 'tsconfig.json'),
    JSON.stringify({
      extends: '../../../tsconfig.base.json',
      compilerOptions: { noEmit: true, types: ['vite/client'] },
      include: ['src'],
    }),
  );
  execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', APP], {
    stdio: 'inherit',
  });
});

test('잘못 실행하면 이유를 알리고 아무것도 만들지 않는다', () => {
  const cases = [
    [['chip', 'ServiceChip', ...REASON], /컴포넌트가 없습니다/],
    [['button', 'service-button', ...REASON], /대문자로 시작/],
    [['button', '../Evil', ...REASON], /대문자로 시작/],
    [['button', 'IconButton', ...REASON], /패키지에 있는 이름/],
    [['accordion', 'AccordionItem', ...REASON], /패키지에 있는 이름/],
    [['accordion', 'ChevronDown', ...REASON], /이미 쓰는 이름/],
    [['button', 'NewButton', '--issue', 'https://example.com/1'], /--reason/],
    [['button', 'NewButton', '--reason', '검사'], /--issue/],
    [['button', 'NewButton', '--reason', '검사', '--issue', '7'], /https:/],
    [
      ['button', 'NewButton', '--reason', '검사', '--issue', 'https://example.com/<번호>'],
      /https:/,
    ],
    [['button', 'NewButton', '--reason', '*/ x', '--issue', 'https://example.com/1'], /\*\//],
    [['button'], /사용법/],
  ];
  for (const [args, reason] of cases) {
    const { status, stderr } = copy(...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(stderr, reason);
  }
  assert.ok(!existsSync(join(LOCAL, 'new-button')));
});

test('같은 이름의 폴더가 있으면 덮어쓰지 않는다', () => {
  const args = ['button', 'KeepButton', ...REASON];
  assert.equal(copy(...args).status, 0);
  const file = join(LOCAL, 'keep-button/KeepButton.tsx');
  writeFileSync(file, '서비스가 고친 내용');
  const { status, stderr } = copy(...args);
  assert.equal(status, 1);
  assert.match(stderr, /이미 있습니다/);
  assert.equal(readFileSync(file, 'utf8'), '서비스가 고친 내용');
});
