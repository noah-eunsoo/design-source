// 컴포넌트 하나의 빌드 설정. 원본(components/<이름>/)을 읽어 packages/react-ui/dist/<이름>/ 에 만든다.
//
// CSS Modules를 미리 처리해 index.css 로 만들고, index.js 가 스스로 불러온다. 서비스는 CSS Modules 설정이 필요 없다.
// 컴포넌트마다 폴더를 나누므로, 서비스가 쓰지 않는 컴포넌트의 CSS는 서비스의 빌드 결과에 들어가지 않는다.
// 코어(components/<이름>/core/)는 따로 배포하지 않고, 연결부가 쓰는 만큼 함께 묶인다 (docs/vision.md).
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import dts from 'vite-plugin-dts';

const REPO_BLOB = 'https://github.com/noah-eunsoo/design-source/blob/main';
const DOCS = ['spec', 'design', 'a11y', 'usage', 'development', 'publishing'];

/** 원본 문서와 소스를 패키지의 docs/<이름>/ · src/<이름>/ 으로 복사한다. 원본은 고치지 않는다. */
export function copySources(repo, pkg, name) {
  const from = join(repo, 'components', name);
  const to = join(pkg, 'docs', name);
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

  cpSync(join(from, 'react/src'), join(pkg, 'src', name), { recursive: true });
  if (existsSync(join(from, 'core')))
    cpSync(join(from, 'core'), join(pkg, 'src', name, 'core'), { recursive: true });
  // 패키지의 src/<이름>/ 에서는 코어가 바로 아래에 있다. 읽는 사람이 따라갈 수 있게 경로를 맞춘다
  for (const file of readdirSync(join(pkg, 'src', name)).filter((f) => /\.tsx?$/.test(f))) {
    const path = join(pkg, 'src', name, file);
    writeFileSync(path, readFileSync(path, 'utf8').replaceAll("'../../core/", "'./core/"));
  }
}

export function componentBuild(repo, pkg, name) {
  const root = join(repo, 'components', name, 'react');
  return {
    root,
    configFile: false,
    logLevel: 'warn',
    plugins: [
      dts({
        tsconfigPath: join(pkg, 'tsconfig.json'),
        entryRoot: join(root, 'src'),
        outDirs: join(pkg, 'dist', name),
        compilerOptions: { rootDir: repo },
        include: [join(root, 'src')],
        // TypeScript 의 엄격한 모듈 설정(node16 · nodenext)에서도 읽히도록 상대 경로에 확장자를 붙인다
        beforeWriteFile: (filePath, content) => ({
          filePath,
          content: content.replace(/(from '\.\.?\/[^']+?)(?:\.js)?'/g, "$1.js'"),
        }),
      }),
    ],
    css: { modules: { generateScopedName: `ds-${name}-[local]` } },
    build: {
      outDir: join(pkg, 'dist', name),
      emptyOutDir: true,
      minify: false, // 읽을 수 있게 둔다. 줄이는 일은 서비스의 빌드가 한다
      lib: {
        entry: join(root, 'src/index.ts'),
        formats: ['es'],
        fileName: 'index',
        cssFileName: 'index',
      },
      rolldownOptions: {
        // 상대 경로가 아닌 import는 모두 외부 의존성이다. package.json 에 선언했는지는 packages:check 가 본다
        external: (id) => !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0'),
        output: { banner: `'use client';\nimport './index.css';` },
      },
    },
  };
}
