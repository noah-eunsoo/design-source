// 더 이상 쓰지 않는 패키지. 코드를 두지 않고 react-ui 의 Button을 그대로 내보낸다.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PKG = import.meta.dirname;
for (const dir of ['dist', 'docs']) {
  rmSync(join(PKG, dir), { recursive: true, force: true });
  mkdirSync(join(PKG, dir));
}
const values = ['Button', 'buttonDefaults', 'buttonSizes', 'buttonTypes', 'buttonVariants'];
const types = ['ButtonProps', 'ButtonSize', 'ButtonType', 'ButtonVariant'];
const from = `from '@noah-eunsoo/react-ui';`;
writeFileSync(join(PKG, 'dist/index.js'), `export { ${values.join(', ')} } ${from}\n`);
writeFileSync(
  join(PKG, 'dist/index.d.ts'),
  `export { ${values.join(', ')} } ${from}\nexport type { ${types.join(', ')} } ${from}\n`,
);
writeFileSync(join(PKG, 'dist/index.css'), `@import '@noah-eunsoo/react-ui/styles.css';\n`);
cpSync(join(PKG, '../react-ui/docs/button/props.json'), join(PKG, 'docs/props.json'));
