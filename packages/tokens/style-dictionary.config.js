// 원본 토큰(../../tokens, DTCG 형식)을 읽는 설정. 결과 파일은 render.mjs 가 만든다.
//
// - primitive/*.json        : 원색 토큰
// - semantic/<이름>.json     : 모드와 상관없는 의미 토큰 (간격·모서리·테두리 두께·타이포) → :root
// - semantic/*.light.json   : 의미 토큰 (라이트 모드) → :root
// - semantic/*.dark.json    : 의미 토큰 (다크 모드) → [data-theme='dark']
import { join } from 'node:path';

const TOKENS = join(import.meta.dirname, '..', '..', 'tokens');

/** Storybook 등에서 쓰는 토큰 목록 (경로, CSS 변수, 값, 참조) */
const jsonList = ({ dictionary }) =>
  JSON.stringify(
    dictionary.allTokens.map((token) => ({
      path: token.path.join('.'),
      cssVar: `--${token.name}`,
      type: token.$type,
      value: token.$value,
      ref:
        typeof token.original.$value === 'string' && token.original.$value.startsWith('{')
          ? token.original.$value
          : undefined,
    })),
  );

const HEADER = [
  'design-source 디자인 토큰 (CSS 변수)',
  '생성 파일: tokens/*.json 에서 npm run tokens 로 만든다. 직접 고치지 않는다.',
  '서비스 색은 이 파일이 아니라 theme.css 에서 변수를 덮어써서 입힌다.',
  "다크 모드는 data-theme='dark' 를 붙인 요소와 그 안에서 켜진다.",
];

/** 모드별 설정. 다크는 다크 파일의 토큰만 출력한다 */
const configFor = ({ files, selector, header, filter }) => ({
  source: [join(TOKENS, 'primitive/**/*.json'), ...files.map((f) => join(TOKENS, 'semantic', f))],
  hooks: {
    formats: { 'ds/json-list': jsonList },
    fileHeaders: { 'ds/header': () => HEADER },
  },
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'ds',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          filter,
          options: {
            outputReferences: true,
            selector,
            fileHeader: header,
            showFileHeader: !!header,
          },
        },
      ],
    },
    json: {
      transformGroup: 'css',
      prefix: 'ds',
      files: [{ destination: 'tokens.json', format: 'ds/json-list', filter }],
    },
  },
});

export const light = configFor({
  // 모드 없는 파일(이름에 점이 없음) + 라이트 모드 파일
  files: ['**/+([a-z0-9-]).json', '**/*.light.json'],
  selector: ':root',
  header: 'ds/header',
});

export const dark = configFor({
  files: ['**/*.dark.json'],
  selector: "[data-theme='dark']",
  filter: (token) => token.filePath.endsWith('.dark.json'),
});
