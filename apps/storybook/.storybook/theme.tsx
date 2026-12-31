// 도구 막대의 라이트 · 다크 전환. 서비스와 같은 방법(data-theme)으로 켠다.
import { useLayoutEffect, type ReactNode } from 'react';
import type { Decorator } from '@storybook/react-vite';

const surface = {
  background: 'var(--ds-color-background-default)',
  color: 'var(--ds-color-text-default)',
};

/** 스토리 화면은 <html>에 붙여 페이지 전체를 바꾼다 */
function PageTheme({ theme, children }: { theme: string; children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    Object.assign(document.body.style, surface);
    return () => {
      delete document.documentElement.dataset.theme;
      document.body.style.background = '';
      document.body.style.color = '';
    };
  }, [theme]);
  return children;
}

export const withTheme: Decorator = (Story, { globals, viewMode }) => {
  const theme = String(globals.theme);
  // 문서 페이지는 글이 밝은 배경이라 예시 상자만 바꾼다
  if (viewMode === 'docs')
    return (
      <div data-theme={theme} style={{ ...surface, padding: 'var(--ds-spacing-inset-xl)' }}>
        <Story />
      </div>
    );
  return (
    <PageTheme theme={theme}>
      <Story />
    </PageTheme>
  );
};
