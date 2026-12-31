import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkModes } from './modes.mjs';

const color = (names) => ({
  color: Object.fromEntries(names.map((name) => [name, { $value: '{color.white}' }])),
});

test('이름이 모두 같으면 통과한다', () => {
  assert.deepEqual(checkModes(color(['a', 'b']), color(['b', 'a'])), []);
});

test('실패해야 함: 다크에 이름이 빠짐', () => {
  assert.deepEqual(checkModes(color(['a', 'b']), color(['a'])), ['다크에 없는 이름: color.b']);
});

test('실패해야 함: 다크에만 있는 이름', () => {
  assert.deepEqual(checkModes(color(['a']), color(['a', 'c'])), ['라이트에 없는 이름: color.c']);
});

test('실패해야 함: 원색을 참조하지 않고 값을 직접 씀', () => {
  assert.deepEqual(checkModes(color(['a']), { color: { a: { $value: '#000000' } } }), [
    '원색을 참조하지 않음: color.a',
  ]);
});
