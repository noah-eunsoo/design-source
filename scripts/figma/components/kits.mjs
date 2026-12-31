// kit.mjs로 만드는 컴포넌트의 목록. 그림은 kits/<이름>.mjs에 하나씩 있고, 치수와 색은 design.md와 같게 둔다.
// 그림의 값은 모두 의미 토큰의 이름이다. draw는 Figma에서 실행되므로 kit.mjs의 HELPERS만 쓴다.
// 순서는 Figma 페이지의 순서다. 컴포넌트를 더하면 끝에 넣는다.
import label from './kits/label.mjs';
import input from './kits/input.mjs';
import textarea from './kits/textarea.mjs';
import checkbox from './kits/checkbox.mjs';
import radio from './kits/radio.mjs';
import select from './kits/select.mjs';
import accordion from './kits/accordion.mjs';
import dialog from './kits/dialog.mjs';
import tooltip from './kits/tooltip.mjs';

export const KITS = [
  label,
  input,
  textarea,
  checkbox,
  radio,
  select,
  accordion,
  dialog,
  tooltip,
].map((k) => ({
  id: k.id,
  page: k.page ?? k.name,
  sets: [k],
}));
