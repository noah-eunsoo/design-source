---
'@noah-eunsoo/react-ui': minor
---

IconButton: 아이콘만 있는 버튼을 추가했습니다. 닫기, 삭제, 고정처럼 아이콘만으로 뜻이 통하는 동작에 씁니다.

- `icon`과 `label`은 필수입니다. `label`은 화면에 보이지 않고 스크린리더가 읽는 이름입니다.
- `variant`, `size`, 비활성, 처리 중의 모양과 동작은 Button과 같습니다. Button은 바뀌지 않았습니다.
- 설치형으로 복사해 만든 IconButton이 있으면, import를 바꾸고 복사본을 지우세요. 루트의 속성은 `data-ds-local`에서 `data-ds="icon-button"`으로 바뀝니다.
