import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { readFeatures } from './src/readFeatures';
import { PAGES, headingsOf, linksOf, resolveLink, visible } from './src/site';

const ROOT = join(import.meta.dirname, '../..');

/** 문서 사이의 링크가 없는 파일이나 제목을 가리키면 빌드를 멈춘다 */
function checkLinks(): Plugin {
  return {
    name: 'check-links',
    apply: 'build',
    buildStart() {
      const files = PAGES.flatMap((page) => page.files);
      const read = (file: string) => visible(readFileSync(join(ROOT, file), 'utf8'));
      const problems = files.flatMap((file) =>
        linksOf(read(file)).flatMap((href) => {
          const { file: target, hash } = resolveLink(file, href);
          if (!target) return [];
          if (!existsSync(join(ROOT, target))) return [`${file}: 없는 파일 ${href}`];
          const known = !hash || !target.endsWith('.md');
          return known || headingsOf(read(target)).some(({ id }) => id === hash)
            ? []
            : [`${file}: 없는 제목 ${href}`];
        }),
      );
      readFeatures(read('docs/features.md')); // 원고의 구조가 화면과 맞지 않으면 여기서 멈춘다
      if (problems.length) this.error(`깨진 링크\n${problems.join('\n')}`);
    },
  };
}

export default defineConfig({
  base: './', // 어느 주소 아래에 올려도 동작하게 상대 경로로 만든다
  appType: 'mpa',
  plugins: [react(), checkLinks()],
  build: {
    rolldownOptions: {
      input: PAGES.map(({ path }) => join(import.meta.dirname, path, 'index.html')),
    },
  },
});
