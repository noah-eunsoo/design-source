// 라이트와 다크의 이름이 같은지 검사한다. 파일을 읽지 않는 순수 함수라 일부러 틀린 예시로 확인할 수 있다 (modes.test.mjs)

/** 토큰 JSON을 { 이름: 값 } 으로 펼친다 */
export function flatten(node, path = []) {
  if (node && typeof node === 'object' && '$value' in node)
    return { [path.join('.')]: node.$value };
  return Object.assign(
    {},
    ...Object.entries(node)
      .filter(([key, value]) => !key.startsWith('$') && value && typeof value === 'object')
      .map(([key, value]) => flatten(value, [...path, key])),
  );
}

/** 문제 목록을 돌려준다. 이름이 빠지면 다크에서 라이트 색이 그대로 보인다 */
export function checkModes(light, dark) {
  const lightTokens = flatten(light);
  const darkTokens = flatten(dark);
  return [
    ...Object.keys(lightTokens)
      .filter((name) => !(name in darkTokens))
      .map((name) => `다크에 없는 이름: ${name}`),
    ...Object.keys(darkTokens)
      .filter((name) => !(name in lightTokens))
      .map((name) => `라이트에 없는 이름: ${name}`),
    ...Object.entries(darkTokens)
      .filter(([, value]) => !/^\{.+\}$/.test(String(value)))
      .map(([name]) => `원색을 참조하지 않음: ${name}`),
  ];
}
