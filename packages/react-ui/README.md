# @noah-eunsoo/react-ui

design-source의 모든 React 컴포넌트입니다. React 18과 19에서 씁니다. 디자인 토큰(`@noah-eunsoo/tokens`)이 함께 설치됩니다.

```bash
npm install @noah-eunsoo/react-ui
cp node_modules/@noah-eunsoo/react-ui/dist/theme.example.css src/theme.css   # 처음 한 번
```

```tsx
// 앱 진입점에서 한 번
import '@noah-eunsoo/react-ui/fonts.css'; // 기본 폰트 (Noto Sans KR)
import '@noah-eunsoo/react-ui/tokens.css'; // CSS 변수 --ds-*
import '@noah-eunsoo/react-ui/focus.css'; // 선택: 컴포넌트가 아닌 링크 · 버튼에도 같은 포커스 라인
import './theme.css'; // 서비스 테마. 반드시 마지막

// 쓰는 곳 (컴포넌트의 CSS는 함께 불러와집니다)
import { Button, IconButton } from '@noah-eunsoo/react-ui';

<Button label="저장" onClick={save} />;
<IconButton label="닫기" icon={<X />} onClick={close} />; // X는 lucide-react의 아이콘
```

## 이 패키지에 들어 있는 것

| 폴더               | 내용                                                                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/<컴포넌트>/` | 사용법(`usage.md`), 명세(`spec.md`), 디자인(`design.md`), 접근성(`a11y.md`), 개발(`development.md`), 퍼블리싱(`publishing.md`), 속성 데이터(`props.json`) |
| `src/<컴포넌트>/`  | 원본 소스. **읽기만 하세요.** import할 수 없습니다                                                                                                        |
| `bin/`             | 이름을 바꿔 복사하는 명령(아래)                                                                                                                           |
| `dist/`            | 빌드 결과                                                                                                                                                 |

**쓰기 전에 `docs/<컴포넌트>/usage.md`를 읽으세요.** 스타일을 맞추기 전에는 `publishing.md`의 "서비스에서 덮어써도 되는 것과 안 되는 것"을 읽으세요. 이 패키지의 코드를 고치지 마세요. 색은 `theme.css`에서 토큰을 바꾸고, 기능을 더하려면 감싸서 만드세요.

## 복사해서 다른 컴포넌트 만들기

그대로 쓰기와 감싸기로 해결되지 않을 때만 씁니다. [이슈](https://github.com/noah-eunsoo/design-source/issues)를 먼저 만들고, 새 이름으로 복사합니다. 파일과 컴포넌트, 타입의 이름이 함께 바뀌어 `src/design-system/local/`에 들어갑니다.

```bash
npx @noah-eunsoo/react-ui copy button ServiceButton --reason "눌린 상태를 유지해야 함" --issue "https://github.com/noah-eunsoo/design-source/issues/<번호>"
```

자세한 방법과 shadcn으로 복사하는 방법은 [개별 설치](https://github.com/noah-eunsoo/design-source/blob/main/docs/copy-install.md)에 있습니다.
