import type { Preview } from '@storybook/react-vite';
import { ComponentDocsPage } from './docs/ComponentDocsPage';
import { withImport } from './docs/code';
import { propsOf } from './docs/source';
import { withTheme } from './theme';
// 토큰 패키지에 들어가는 파일을 그대로 불러온다: 기본 폰트, 토큰 CSS 변수 (npm run tokens)
import '../../../registry/fonts/fonts.css';
import '../../../registry/tokens/tokens.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: '라이트 · 다크 모드',
      toolbar: {
        title: '테마',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'light', title: '라이트', icon: 'sun' },
          { value: 'dark', title: '다크', icon: 'moon' },
        ],
      },
    },
  },
  // 테스트는 두 모드로 한 번씩 실행한다 (vitest.config.ts)
  initialGlobals: { theme: import.meta.env.VITE_DS_THEME ?? 'light' },
  decorators: [withTheme],
  parameters: {
    layout: 'centered',
    // 접근성 위반(axe)이 있으면 테스트를 실패시킨다
    a11y: { test: 'error' },
    docs: {
      // 모든 컴포넌트가 같은 문서 페이지를 쓴다 (tags: ['autodocs'] + parameters.dsComponent)
      page: ComponentDocsPage,
      toc: { headingSelector: 'h2, h3', title: '목차' },
      source: {
        // Controls 에서 바꾼 값이 코드 예시에 바로 반영된다
        type: 'dynamic',
        transform: (code: string, context: { parameters: Record<string, unknown> }) => {
          const name = context.parameters.dsComponent;
          if (typeof name !== 'string') return code;
          return withImport(code, name, propsOf(name)?.props ?? []);
        },
      },
    },
  },
};

export default preview;
