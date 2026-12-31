// Input과 Textarea가 함께 쓰는 틀. 상태마다의 색은 kit.mjs의 FIELD에 있다
import { kit } from '../kit.mjs';

export const field = (id, name, placeholder, draw) =>
  kit({
    id,
    name,
    axes: ['size', 'state'],
    cell: 216,
    row: id === 'input' ? 72 : 120,
    draw,
    read: (a) => {
      const text = a.value ?? a.defaultValue;
      const state = a.disabled
        ? 'disabled'
        : a.readOnly
          ? 'readOnly'
          : a.invalid
            ? 'invalid'
            : text
              ? 'filled'
              : 'default';
      return {
        b: { size: a.size ?? 'md', state },
        t: text ? { value: text } : { placeholder: a.placeholder ?? placeholder },
        w: 260,
      };
    },
  });
