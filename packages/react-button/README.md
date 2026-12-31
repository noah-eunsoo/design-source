# @noah-eunsoo/react-button (더 이상 쓰지 않음)

**`@noah-eunsoo/react-ui`를 쓰세요.** 모든 React 컴포넌트가 그 패키지 하나에 들어 있습니다. 이 패키지는 1.2.0이 마지막이고, `react-ui`의 Button을 그대로 내보냅니다. 모양과 동작은 같습니다.

## 바꾸는 방법

```bash
npm uninstall @noah-eunsoo/react-button @noah-eunsoo/tokens
npm install @noah-eunsoo/react-ui
```

| 바꾸기 전                                            | 바꾼 뒤                                          |
| ---------------------------------------------------- | ------------------------------------------------ |
| `import { Button } from '@noah-eunsoo/react-button'` | `import { Button } from '@noah-eunsoo/react-ui'` |
| `import '@noah-eunsoo/tokens/fonts.css'`             | `import '@noah-eunsoo/react-ui/fonts.css'`       |
| `import '@noah-eunsoo/tokens/tokens.css'`            | `import '@noah-eunsoo/react-ui/tokens.css'`      |

`theme.css`와 `data-ds` 선택자는 고치지 않아도 됩니다.
