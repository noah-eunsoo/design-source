// npm run tokens — 토큰 결과물을 파일로 쓴다. 생성 결과는 손으로 고치지 않는다
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { CSS_FILE, JSON_FILE, render } from './render.mjs';

const { css, json } = await render();
for (const [file, content] of [
  [CSS_FILE, css],
  [JSON_FILE, json],
]) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
