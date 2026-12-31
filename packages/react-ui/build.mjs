// components/ 의 모든 React 컴포넌트를 패키지 하나로 만든다. 새 컴포넌트는 폴더를 만들면 자동으로 들어간다.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
import { ROOT, listComponents } from '../../scripts/packages/list.mjs';
import { componentBuild, copySources } from './component-build.mjs';

const PKG = import.meta.dirname;
for (const dir of ['dist', 'docs', 'src']) rmSync(join(PKG, dir), { recursive: true, force: true });
mkdirSync(join(PKG, 'dist'), { recursive: true });

const names = listComponents();
for (const name of names) {
  await build(componentBuild(ROOT, PKG, name));
  copySources(ROOT, PKG, name);
}

const write = (file, lines) => writeFileSync(join(PKG, 'dist', file), `${lines.join('\n')}\n`);
// 'use client' 는 컴포넌트마다 있다. 입구에 붙이면 Next.js가 export * 를 막는다
const entry = names.map((name) => `export * from './${name}/index.js';`);
write('index.js', entry);
write('index.d.ts', entry);
write(
  'styles.css',
  names.map((name) => `@import './${name}/index.css';`),
);
// 토큰 패키지를 그대로 가리킨다. pnpm에서는 서비스가 직접 설치하지 않은 tokens를 불러올 수 없어서 여기로 연다
for (const file of ['tokens.css', 'fonts.css', 'focus.css'])
  write(file, [`@import '@noah-eunsoo/tokens/${file}';`]);
cpSync(join(ROOT, 'registry/theme/theme.example.css'), join(PKG, 'dist/theme.example.css'));
console.log(`✔ 컴포넌트 ${names.length}개: ${names.join(', ')}`);
