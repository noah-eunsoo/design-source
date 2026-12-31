# scripts

원본 데이터(`tokens/`, `components/<name>/<name>.props.json`)에서 각 플랫폼 결과물을 만드는 생성 스크립트를 두는 곳입니다.

생성기 목록입니다.

| 입력                  | 출력                                                                                                      |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| `props.json`          | React 컴포넌트 타입 — 완료: `npm run props` (Vue · Angular · Web Component는 예정)                        |
| `props.json`, md 문서 | Figma 컴포넌트 · 안내 화면 · Specs — 완료: `npm run figma:components`, [figma/README.md](figma/README.md) |
| `props.json`          | 문서의 prop 표 — 완료: `npm run props`                                                                    |
| `tokens/`             | Figma 변수 (code syntax 포함) — 완료: [figma/README.md](figma/README.md)                                  |

토큰 → CSS 변수 변환은 `packages/tokens`(Style Dictionary)가 맡습니다.

생성된 결과물은 손으로 고치지 않습니다. 원본 JSON을 고친 뒤 스크립트를 다시 실행합니다.
