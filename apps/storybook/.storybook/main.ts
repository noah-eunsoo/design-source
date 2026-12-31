import { createRequire } from 'node:module';
import path from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';

// 패키지와 같은 폰트 (registry/fonts/fonts.css)
const FONT = path.dirname(
  createRequire(import.meta.url).resolve('@fontsource-variable/noto-sans-kr/package.json'),
);

const config: StorybookConfig = {
  stories: [
    '../src/**/*.stories.@(ts|tsx)',
    '../../../components/*/react/stories/*.stories.@(ts|tsx)',
  ],
  staticDirs: [
    '../../docs/public', // 로고(favicon.svg)를 가이드 사이트와 함께 쓴다
    { from: FONT, to: '/fonts' }, // 메뉴와 도구 막대의 글꼴 (manager-head.html)
  ],
  addons: [
    '@storybook/addon-docs', // 문서 페이지 (.storybook/docs/ComponentDocsPage.tsx)
    '@storybook/addon-vitest', // 스토리를 테스트로 실행 (npm run test)
    '@storybook/addon-a11y', // axe 접근성 검사 (위반이면 테스트 실패)
    'storybook-addon-pseudo-states', // hover · active · focus-visible 상태를 화면에 고정
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  features: {
    sidebarOnboardingChecklist: false, // "Level up" 안내를 끈다
  },
  // 동작 테스트는 개발용이라 메뉴에서 숨긴다. 검색 칸 옆 필터에서 tests 를 켜면 보인다. 테스트는 그대로 실행된다
  tags: { tests: { defaultFilterSelection: 'exclude' } },
  core: {
    disableTelemetry: true,
  },
};

export default config;
