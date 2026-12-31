import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: [
    '../src/**/*.stories.@(ts|tsx)',
    '../../../components/*/react/stories/*.stories.@(ts|tsx)',
  ],
  staticDirs: ['../../docs/public'], // 로고(favicon.svg)를 가이드 사이트와 함께 쓴다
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
  core: {
    disableTelemetry: true,
  },
};

export default config;
