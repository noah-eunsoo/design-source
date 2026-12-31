// npm run tokens:check
// tokens/*.json 에서 새로 만든 결과가 커밋된 registry/tokens/tokens.css 와 같은지 확인한다.
// 다르면 `npm run tokens` 를 실행하고 결과를 함께 커밋해야 한다.
// 라이트와 다크의 이름이 다르면 render() 가 실패한다.
import { existsSync, readFileSync } from 'node:fs';
import { CSS_FILE, render } from './render.mjs';

const { css } = await render();
const committed = existsSync(CSS_FILE) ? readFileSync(CSS_FILE, 'utf8') : '';
if (committed !== css) {
  console.error(
    '✖ registry/tokens/tokens.css 가 tokens/ 와 다릅니다. npm run tokens 를 실행해 다시 생성하세요.',
  );
  process.exit(1);
}
console.log(
  '✔ registry/tokens/tokens.css 가 tokens/ 와 일치하고, 라이트와 다크의 이름이 같습니다.',
);
