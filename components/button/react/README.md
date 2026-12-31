# @noah-eunsoo/react-button

design-source의 Button입니다. React 18과 19에서 씁니다.

```bash
npm install @noah-eunsoo/react-button @noah-eunsoo/tokens
```

```tsx
// 앱 진입점에서 한 번
import '@noah-eunsoo/tokens/fonts.css';
import '@noah-eunsoo/tokens/tokens.css';
import './theme.css'; // 서비스 테마. 반드시 마지막

// 쓰는 곳 (Button의 CSS는 함께 불러와집니다)
import { Button } from '@noah-eunsoo/react-button';

<Button label="저장" onClick={save} />;
```

## 이 패키지에 들어 있는 것

| 폴더    | 내용                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------ |
| `docs/` | 사용법(`usage.md`), 명세(`spec.md`), 디자인(`design.md`), 접근성(`a11y.md`), 속성 데이터(`props.json`) |
| `src/`  | 원본 소스. **읽기만 하세요.** import할 수 없습니다                                                     |
| `dist/` | 빌드 결과                                                                                              |

**쓰기 전에 `docs/usage.md`를 읽으세요.** 이 패키지의 코드를 고치지 마세요. 색은 `theme.css`에서 토큰을 바꾸고, 기능을 더하려면 감싸서 만드세요.
