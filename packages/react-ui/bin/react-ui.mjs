#!/usr/bin/env node
// 컴포넌트의 소스를 서비스로 복사하면서 이름을 바꾼다. 설치된 패키지의 src/ 를 쓰므로 쓰고 있는 버전과 같은 코드다.
//   npx @noah-eunsoo/react-ui copy button ServiceButton --reason "…" --issue "https://…"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { parseArgs } from 'node:util';

const SRC = join(import.meta.dirname, '../src');
const PKG = JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8'));
const LOCAL = 'src/design-system/local';

const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1));
const pascal = (kebab) => kebab.replace(/(?:^|-)(\w)/g, (_, letter) => letter.toUpperCase());
const camel = (name) => name[0].toLowerCase() + name.slice(1);
const kebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const components = readdirSync(SRC).sort();
const usage = `사용법
  npx ${PKG.name} copy <컴포넌트> <새 이름> --reason "<복사한 이유>" --issue "<이슈 주소>"

예
  npx ${PKG.name} copy button ServiceButton --reason "눌린 상태를 유지해야 함" --issue "https://…"

컴포넌트: ${components.join(', ')}`;

function stop(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function readArgs() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        reason: { type: 'string' },
        issue: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    return stop(`${error.message}\n\n${usage}`);
  }
}

const { positionals, values } = readArgs();
const [command, from, name, ...extra] = positionals;
if (values.help || !command) {
  console.log(usage);
  process.exit(0);
}
if (command !== 'copy' || !from || !name || extra.length) stop(`명령을 확인하세요.\n\n${usage}`);
if (!components.includes(from))
  stop(`"${from}" 컴포넌트가 없습니다. 고를 수 있는 것: ${components.join(', ')}`);
if (!/^[A-Z][A-Za-z0-9]*$/.test(name))
  stop(`새 이름은 대문자로 시작하는 영문과 숫자로 적습니다(예: ServiceButton). 받은 값: ${name}`);

// 패키지가 내보내는 이름과 겹치면 어느 것을 불러왔는지 구분할 수 없다
const exported = components.flatMap((component) =>
  [...readFileSync(join(SRC, component, 'index.ts'), 'utf8').matchAll(/\b[A-Z]\w*/g)].map(
    ([word]) => word,
  ),
);
if (exported.includes(name))
  stop(`${name}은(는) 패키지에 있는 이름입니다. 다른 이름을 적으세요(예: Service${name}).`);

const reason = values.reason?.replace(/\s+/g, ' ').trim();
const issue = values.issue?.trim();
if (!reason) stop('--reason 에 복사한 이유를 적으세요. 패키지와 감싸기로 안 된 이유입니다.');
if (reason.includes('*/')) stop('--reason 에 */ 를 쓸 수 없습니다.');
if (!issue) stop('--issue 에 이슈 주소를 적으세요. 서비스에서만 쓸 것이라도 이슈를 먼저 만듭니다.');
if (!/^https:\/\/[^\s*<>]+$/.test(issue))
  stop(`--issue 는 https:// 로 시작하는 주소로 적습니다. 받은 값: ${issue}`);

if (!existsSync('package.json')) stop('package.json 이 있는 프로젝트 폴더에서 실행하세요.');
const folder = kebab(name);
const target = join(LOCAL, folder);
if (existsSync(target)) stop(`${target} 폴더가 이미 있습니다. 덮어쓰지 않았습니다.`);

const source = listFiles(join(SRC, from)).map((file) => ({
  file,
  text: readFileSync(join(SRC, from, file), 'utf8'),
}));
// 소스가 이미 쓰는 이름(불러온 아이콘, 브라우저 타입 등)이면 바꾼 뒤에 서로 겹친다
if (source.some(({ text }) => new RegExp(`\\b${name}\\b`).test(text)))
  stop(`${name}은(는) 복사할 소스가 이미 쓰는 이름입니다. 다른 이름을 적으세요.`);

const old = pascal(from);
// buttonDefaults 처럼 속성 파일이 내보내는 값
const constants = source
  .flatMap(({ text }) => [...text.matchAll(/^export const (\w+)/gm)].map(([, word]) => word))
  .filter((word) => word.startsWith(camel(old)));

function rename(text) {
  const renamed = text
    // 생성 파일이라는 안내는 복사본에 맞지 않는다. 복사본은 서비스가 고친다
    .replace(/^\/\/ 생성 파일:.*\n+/, '')
    .replaceAll('data-ds=', 'data-ds-local=')
    .replace(new RegExp(`(data-ds-local=["'])${from}(?=["'-])`, 'g'), `$1${folder}`)
    .replace(new RegExp(`(from '\\./)${from}(?=\\.)`, 'g'), `$1${folder}`)
    .replace(/(from '\.\/[\w-]+\.props)\.gen'/g, "$1'")
    // ButtonProps, getButtonState 는 바꾸고 IconButton, HTMLButtonElement, ButtonHTMLAttributes 는 두어야 한다
    .replace(
      new RegExp(`(?<![A-Za-z])(get|create)?${old}(?!HTMLAttributes)(?=[A-Z]|\\b)`, 'g'),
      (_, prefix = '') => prefix + name,
    );
  return constants.reduce(
    (result, word) =>
      result.replace(new RegExp(`\\b${word}\\b`, 'g'), camel(name) + word.slice(camel(old).length)),
    renamed,
  );
}

const head = `/**
 * 원본: ${PKG.name}@${PKG.version} ${old}
 * 복사한 이유: ${reason}
 * 이슈: ${issue}
 */
`;
const renameFile = (file) =>
  join(
    dirname(file),
    basename(file)
      .replace(new RegExp(`^${from}(?=\\.)`), folder)
      .replace(new RegExp(`^${old}(?=\\.)`), name)
      .replace('.props.gen.', '.props.'),
  );

const written = source.map(({ file, text }) => {
  const path = join(target, renameFile(file));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, head + rename(text));
  return path;
});

console.log(`✔ ${old} → ${name} (${PKG.version})
${written.map((path) => `  ${path}`).join('\n')}

다음에 할 일
  1. 불러오기: import { ${name} } from './design-system/local/${folder}';  (쓰는 파일의 위치에 맞게)
  2. 고치기 전에 읽기: node_modules/${PKG.name}/docs/${from}/ 의 spec.md, a11y.md, publishing.md
  3. 고친 이유는 이슈에도 남기기: ${issue}`);
