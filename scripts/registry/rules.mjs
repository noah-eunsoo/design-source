// 설치형(registry.json) 규칙. 복사본이 빠진 파일 없이 동작하고, 패키지 컴포넌트와 섞이지 않게 한다.
// - 항목은 컴포넌트뿐이다. 토큰 · 폰트 · 테마 템플릿은 npm 패키지로만 준다
// - 연결부의 src/ 를 빠짐없이 src/design-system/local/<이름>/ 으로 복사한다
// - 의존성은 컴포넌트 패키지와 같다 (토큰은 peerDependencies, 나머지는 dependencies)

/** components 는 이름 → { manifest, sources } (sources 는 react/src/ 안의 파일 경로) */
export function checkRegistry(items, components) {
  return items.flatMap(
    ({ name, files = [], dependencies = [], registryDependencies = [], docs }) => {
      const component = components[name];
      if (!component) return [`${name}: 컴포넌트가 아닌 항목입니다. npm 패키지로 줍니다`];
      const problems = [];
      const expected = component.sources.map((file) => [
        `components/${name}/react/src/${file}`,
        `~/src/design-system/local/${name}/${file}`,
      ]);
      const actual = new Map(files.map(({ path, target }) => [path, target]));
      for (const [path, target] of expected) {
        if (!actual.has(path)) problems.push(`${name}: 빠진 파일 ${path}`);
        else if (actual.get(path) !== target)
          problems.push(`${name}: ${path} 의 설치 위치가 ${target} 이 아닙니다`);
        actual.delete(path);
      }
      for (const path of actual.keys()) problems.push(`${name}: src/ 에 없는 파일 ${path}`);

      const { dependencies: own = {}, peerDependencies: peers = {} } = component.manifest;
      const tokens = Object.entries(peers).filter(([dep]) => dep.endsWith('/tokens'));
      const wanted = [...Object.entries(own), ...tokens].map(([dep, range]) => `${dep}@${range}`);
      if ([...wanted].sort().join() !== [...dependencies].sort().join())
        problems.push(`${name}: dependencies 는 ${wanted.join(', ')} 이어야 합니다`);
      if (registryDependencies.length)
        problems.push(`${name}: registryDependencies 를 쓰지 않습니다`);
      if (!docs?.includes('copy-install.md'))
        problems.push(`${name}: docs 에 docs/copy-install.md 안내가 있어야 합니다`);
      return problems;
    },
  );
}
