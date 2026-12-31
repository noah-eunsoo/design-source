// 컴포넌트 패키지의 공용 빌드 설정 (components/<이름>/<core|react>/vite.config.ts 가 쓴다)
//
// 연결부(react): CSS Modules를 미리 처리해 dist/index.css 로 만들고, dist/index.js 가 스스로 불러온다.
//               서비스는 CSS Modules 설정 없이 컴포넌트만 import 하면 된다.
// 코어(core):    순수 TypeScript. CSS도 React도 없다.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import dts from 'vite-plugin-dts';

const REPO_BLOB = 'https://github.com/noah-eunsoo/design-source/blob/main';
const DOCS = ['spec', 'design', 'a11y', 'usage'];

/** 원본 문서(components/<이름>/)를 패키지의 docs/ 로 복사한다. 원본은 고치지 않는다. */
function copyDocs(root, name) {
  const from = dirname(root);
  const to = join(root, 'docs');
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  for (const doc of DOCS) {
    const text = readFileSync(join(from, `${doc}.md`), 'utf8');
    // 폴더 밖을 가리키는 상대 링크는 설치된 곳에서 열리지 않으므로 GitHub 주소로 바꾼다
    const linked = text.replace(/\]\((\.\.\/[^)\s]+)\)/g, (_, href) => {
      const { pathname, hash } = new URL(href, `https://x/components/${name}/`);
      return `](${REPO_BLOB}${decodeURI(pathname)}${decodeURI(hash)})`;
    });
    writeFileSync(join(to, `${doc}.md`), linked);
  }
  const props = JSON.parse(readFileSync(join(from, `${name}.props.json`), 'utf8'));
  delete props.$schema; // 저장소 안의 경로라 패키지에서는 쓸 수 없다
  writeFileSync(join(to, 'props.json'), JSON.stringify(props, null, 2) + '\n');
}

export function componentBuild(root) {
  const kind = basename(root); // core | react
  const name = basename(dirname(root)); // button
  const isReact = kind === 'react';
  return {
    root,
    plugins: [
      dts({
        tsconfigPath: join(root, 'tsconfig.json'),
        include: ['src'],
        // TypeScript 의 엄격한 모듈 설정(node16 · nodenext)에서도 읽히도록 상대 경로에 확장자를 붙인다
        beforeWriteFile: (filePath, content) => ({
          filePath,
          content: content.replace(/(from '\.\.?\/[^']+?)(?:\.js)?'/g, "$1.js'"),
        }),
      }),
      { name: 'ds-docs', apply: 'build', closeBundle: () => copyDocs(root, name) },
    ],
    css: { modules: { generateScopedName: `ds-${name}-[local]` } },
    build: {
      emptyOutDir: true,
      minify: false, // 읽을 수 있게 둔다. 줄이는 일은 서비스의 빌드가 한다
      lib: {
        entry: resolve(root, 'src/index.ts'),
        formats: ['es'],
        fileName: 'index',
        cssFileName: 'index',
      },
      rolldownOptions: {
        // 상대 경로가 아닌 import는 모두 외부 의존성이다. package.json 에 선언했는지는 packages:check 가 본다
        external: (id) => !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0'),
        output: isReact ? { banner: `'use client';\nimport './index.css';` } : {},
      },
    },
  };
}

/** 토큰 패키지: 배포할 파일을 dist/ 로 모은다 (tokens.css · tokens.json 은 Style Dictionary가 만든다) */
export function collectTokens(repo, dist) {
  mkdirSync(dist, { recursive: true });
  for (const file of ['tokens/tokens.css', 'fonts/fonts.css', 'theme/theme.example.css'])
    cpSync(join(repo, 'registry', file), join(dist, basename(file)));
}
