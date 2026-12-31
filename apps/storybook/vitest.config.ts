import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

// CI(Linux)는 Playwright가 설치한 Chromium을 쓴다.
// 로컬은 설치된 Google Chrome을 쓴다(Playwright Chromium은 macOS 13을 지원하지 않음).
// 로컬에서도 Playwright Chromium을 쓰려면 PW_BUNDLED_CHROMIUM=1
const useBundledChromium = Boolean(process.env.CI || process.env.PW_BUNDLED_CHROMIUM);

// 스토리를 테스트로 실행한다 (play 함수 + 접근성 검사). npm run test
// https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
const project = (name: string, theme: 'light' | 'dark') => ({
  extends: true as const,
  plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') })],
  test: {
    name,
    env: { VITE_DS_THEME: theme },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        ...(useBundledChromium ? {} : { launchOptions: { channel: 'chrome' } }),
        // 색이 바뀌는 도중에 검사하지 않도록 전환을 끈다. 동작 줄이기 규칙이 빠지면 테스트가 실패한다
        contextOptions: { reducedMotion: 'reduce' },
      }),
      instances: [{ browser: 'chromium' as const }],
    },
  },
});

// 같은 스토리를 라이트와 다크로 한 번씩 실행한다. 모드를 정해 둔 스토리(globals.theme)는 그 모드로만 돈다
export default defineConfig({
  // 테스트 도중에 발견하면 화면을 다시 불러와 실패한다. 미리 준비한다 (.storybook/brand.ts)
  optimizeDeps: { include: ['storybook/theming/create'] },
  test: { projects: [project('storybook', 'light'), project('storybook-dark', 'dark')] },
});
