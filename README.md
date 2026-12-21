# 작동하는 예시 웹앱 (GitHub Pages)

솔로데스크(SoloDesk)와 듀티케어의 실제 작동 예시 웹앱을 정적 사이트로 배포합니다.

- `/` — 두 예시 웹앱으로 이동하는 안내 페이지
- `/cheonggu/` — **솔로데스크(SoloDesk)** 올인원 예시 웹앱 (스케줄·마감 / 고객·거래처(개인 고객·기업 거래처) / 결제·미수금 / 세금·정산, 기존 청구독촉 URL 유지)
- `/dutycare/` — 듀티케어 예시 웹앱 (교대 근무표 자동 편성·규칙 검증)

## 구성

- `index.html`, `cheonggu/index.html`, `dutycare/index.html`: 미니앱용 HTML을 독립 웹에서도 그대로 열리도록 변환한 파일입니다.
  - 원본이 Pickle 앱이 주입하는 아이콘 선반(`#glyph-*`)을 참조하므로, 사용한 모든 아이콘을 `<symbol>` 인라인 SVG 스프라이트로 문서 안에 정의했습니다.
  - Pretendard 웹폰트는 jsDelivr CDN(`pretendard-dynamic-subset.min.css`)에서 불러옵니다.
- `dutycare/engine.js`: 듀티케어 근무표 편성·검증 엔진
- `.nojekyll`: GitHub Pages에서 Jekyll 빌드 없이 정적 파일을 그대로 올리기 위한 표시 파일

## GitHub Pages 설정

- 저장소 이름이 `gahee2002-ops.github.io`이면 `main` 브랜치 루트에서 자동 게시됩니다.
- 다른 이름의 저장소라면 Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`로 설정하세요.
