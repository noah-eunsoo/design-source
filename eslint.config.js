import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { FRAMEWORK_IMPORT } from './scripts/packages/rules.mjs';

export default defineConfig([
  globalIgnores([
    '**/dist/',
    '**/storybook-static/',
    '**/node_modules/',
    'scripts/figma/out/',
    'packages/react-ui/src/',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['apps/**/*.{ts,tsx}', 'components/*/react/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  storybook.configs['flat/recommended'],
  {
    files: [
      '**/*.config.{js,ts}',
      'scripts/**/*.{js,mjs}',
      'packages/*/*.mjs',
      'packages/*/bin/*.mjs',
    ],
    languageOptions: { globals: globals.node },
  },
  {
    // 코어와 상태 로직은 화면 도구를 가져다 쓰지 않는다 (docs/vision.md "패키지와 폴더 구조")
    files: ['components/*/core/**/*.ts', 'components/**/*.state.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: FRAMEWORK_IMPORT.source,
              message:
                '코어와 *.state.ts 는 프레임워크에 의존하지 않습니다. 연결부(react)에서 쓰세요.',
            },
            { regex: '\\.css$', message: '코어와 *.state.ts 는 스타일을 불러오지 않습니다.' },
          ],
        },
      ],
    },
  },
]);
