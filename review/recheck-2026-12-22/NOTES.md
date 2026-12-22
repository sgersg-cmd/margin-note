# 마진노트 보안·버그·글자배열·오타 리체크 (2026-12-22)

- 대상: `projects/boss-calc/` 라이브 12개 페이지 + `robots.txt`·`sitemap.xml`·자산 (`https://sgersg-cmd.github.io/margin-note/`)
- 기준: 수정 전 라이브/로컬 해시 일치(12개 페이지·css·js 전부 동일), `main` = `origin/main` (`c9347c0`)
- 데이터 수집: 2026-12-22 19:54~20:05 (KST), Playwright Chromium, 로컬 HTTP 서버 + 라이브 병행
- 수정 커밋: `ffdfa30` — 라이브 반영 확인 20:05:25 (12개 페이지·`app.js`·`style.css` 해시 로컬과 일치), 반영 후 라이브 재검수 완료

## 1. 보안 점검 — 이상 없음

| 항목 | 결과 |
| --- | --- |
| 외부 링크 | `privacy.html`의 2개(Google 광고 설정, aboutads.info) 모두 `target="_blank" rel="noopener nofollow"` — `noopener` 있어 역탭내빙 차단. `noreferrer`는 없으나 정책 안내 링크라 문제 없음 |
| 그 밖의 링크 | 전부 사이트 내부 상대/절대 링크 또는 `mailto:sgersg@naver.com`(privacy·contact, 공개용) |
| `javascript:` href / 위험한 `on*` | 0건. 인라인 핸들러는 계산기 `<form onsubmit="return false">` 3개뿐(전송 없음, `action` 없음) |
| 인라인 스크립트 | JSON-LD 블록과 `index.html` 하단 헤더 탭 표시용 익명 함수 1개(고정 DOM 조작만) |
| `app.js` 위험 패턴 | `eval`·`new Function`·`document.write`·`fetch`·`localStorage`·`sessionStorage`·`postMessage` 0건. `innerHTML` 3곳은 숫자/고정 문구 조합만 넣음(사용자 입력 삽입 없음) |
| 외부 스크립트 | AdSense 스크립트는 주석 처리(플레이스홀더 `ca-pub-XXXXXXXXXXXXXXXX`), 로드되는 외부 스크립트 0건. 폰트·CSS·JS 전부 자체 호스팅 |
| 비밀·키 노출 | API 키·토큰·비밀번호류 패턴 0건 (`ca-pub-XXXXXXXXXXXXXXXX`는 미사용 플레이스홀더) |
| 혼합 콘텐츠 | `http://` 리소스 0건 |
| 이미지 alt | 전부 존재 |

## 2. 버그 점검 — 이상 없음

- **콘솔·네트워크**: 12개 페이지 × 뷰포트 3종(1280·390·320) 로컬+라이브, index 탭 3개 클릭 포함 → 콘솔 오류 **0**, JS 페이지 오류 **0**, 실패 요청 **0**, HTTP 4xx/5xx **0**.
- **가로 넘침·잘림**: 문서 `scrollWidth > clientWidth` **0건**. 텍스트 잘림(`overflow:hidden`으로 `scrollWidth>clientWidth`) **0건**, 말줄임(`text-overflow:ellipsis`) 실제 잘림 **0건**, 컨테이너보다 넓은 낱말 **0건**.
  - 390/320에서 표(`table-wrap`)는 설계대로 컨테이너 안에서 가로 스크롤(페이지 넘침 아님), `skip` 링크는 화면 밖 대기(정상).
- **동작**: 해시 라우트 `#margin`/`#delivery`/`#bep` → 해당 탭 선택 정상, `#guides`/`#basis`/`#guide-*` → 계산 기준 펼침+스크롤 정상, 탭 클릭 3개 정상. 초기화·역산·키보드·콤마 포맷은 `verify-live.py`가 확인.
- **기존 검증 스크립트** (수정 전·후 동일):
  - `work/verify-live.py` **165/165 통과**
  - `work/verify-guides.py` **609/609 통과**
  - `work/verify-seo.py` **124/124 통과**
- **링크·구조**: 12개 페이지 + `robots.txt`·`sitemap.xml`·`favicon.svg`·`assets/og-image.png`·Google 확인 파일 모두 200. 깨진 내부 링크 0, 내부 앵커 미존재 0, 중복 `id` 0.

## 3. 글자배열·오타 — 3건 수정

### (1) 모바일 390px 제목·요약의 어색한 줄바꿈 (CSS 줄바꿈 규칙만 추가)

수정 전 390px에서 마지막 줄에 한 글자·한 단어만 남는 줄바꿈이 있었다.

| 페이지 | 요소 | 수정 전 줄 | 수정 후 줄 |
| --- | --- | --- | --- |
| `guides/store-bep-2026.html` | H1 | 월세·인건비 반영한 / 우리 매장 손익분기점(BEP) 매출 잡는 / **법** | 월세·인건비 반영한 / 우리 매장 손익분기점(BEP) 매출 / 잡는 법 |
| `guides/weekly-holiday-pay-2026.html` | H1 | 주휴수당 포함 알바 시급 / 실제 인건비 계산법 (2026년 최저임금 / **기준)** | 주휴수당 포함 알바 시급 / 실제 인건비 계산법 (2026년 / 최저임금 기준) |
| `guides/vat-card-set-aside-2026.html` | H2 4번 | …통장에 들어오기 전에 이미 빠진 / **돈** | 4. 카드 수수료: 통장에 / 들어오기 전에 이미 빠진 돈 |
| `guides/weekly-holiday-pay-2026.html` | H2 1번 | 시급 10,320원이 실제로는 13,721원이 되는 / **이유** | 1. 시급 10,320원이 실제로는 / 13,721원이 되는 이유 |
| `guides/delivery-settlement-2026.html` | H2 3번 | …함정 — 수수료에도 세금이 / **붙습니다** | 3. 부가세 별도라는 함정 — / 수수료에도 세금이 붙습니다 |
| `index.html` | H2 2번 | …통장에 들어오는 돈과 남는 돈은 / **다릅니다** | 2. 배달앱 정산 — 통장에 / 들어오는 돈과 남는 돈은 다릅니다 |
| `guides/food-cost-ratio-2026.html` | H2 2·3번 / FAQ | …제육볶음 / **38.0%**, …치즈케이크 / **34.6%**, …30~35%라고 / **하나요?** | 김치찌개 / 32.3%, 제육볶음 38.0% / 아메리카노 / 8.2%, 치즈케이크 34.6% / …적정 / 기준이 30~35%라고 하나요? |
| `guides/opening-discount-2026.html` | FAQ | …할인을 더 키워야 / **하나요?** | 오픈 첫 주에 손님이 너무 없으면 / 할인을 더 키워야 하나요? |
| `guides/index.html`·관련 글 카드 | 카드 제목 | …매출 잡는 / **법**, …맞추는 / **계산법**, …통장 쪼개기 / **기준** | 월세·인건비 반영한 우리 매장 / 손익분기점(BEP) 매출 잡는 법 등 2줄 균형 |

조치 — `assets/css/style.css` 맨 위 기본 타이포 영역에 추가(색·크기·여백·글자·문구 변경 없음):

```css
.page h1 { text-wrap: pretty; }
.hero h1, .prose h2, .prose h3, .guide h2, .guide h3,
.faq summary, .article-card strong, .rg-t { text-wrap: balance; }
```

- 1280px 데스크톱은 줄바꿈 변화 0건(원래 줄이 좋아 규칙이 반응하지 않음).
- 320px은 개선 다수(예: vat-card H1 `…미리 떼어 / 놓는 / …` → `…미리 / 떼어 놓는 / …`).
- `text-wrap: pretty/balance` 미지원 브라우저에서는 기존 줄바꿈 그대로.

### (2) index 푸터 날짜 줄바꿈

- 수정 전(390): `© 2026 마진노트 · sgersg-cmd.github.io/margin-note · 최근 고친 날 2026. 12.` / `22.`
- 수정 후: `… 최근 고친 날` / `2026. 12. 22.`
- 조치: `index.html` 푸터에 `<span class="nowrap">2026. 12. 22.</span>`, CSS에 `.nowrap { white-space: nowrap; }` 추가. (다른 페이지 푸터는 390·320에서 한 줄에 들어가 해당 없음)

### (3) 오타 1건

- `guides/store-bep-2026.html` FAQ 답변: `그달은 손실입니다.` → **`그 달은 손실입니다.`**
  - 화면 본문 `<p>`와 FAQPage JSON-LD 문답을 같은 문장으로 함께 수정(FAQ 화면=JSON-LD 일치 유지).
  - 원본 조각 `work/guide-src/store-bep-2026.body.html`도 같이 수정.

## 4. 수정 후 검증

| 항목 | 결과 |
| --- | --- |
| `work/verify-live.py` | **165/165 통과** |
| `work/verify-guides.py` | **609/609 통과** |
| `work/verify-seo.py` | **124/124 통과** |
| 콘솔·네트워크 오류 (로컬, 12페이지×3뷰포트) | **0 / 0 / 0 / 0** |
| 가로 넘침·잘림·말줄임 (위 동일 조건) | **0건** |
| 390px 제목·요약 마지막 줄 1단어 고아 | 수정 전 다수 → 수정 후 **0건** (탭 번호 배지 제외) |
| 1280px 줄바꿈 변화 | **0건** |
| index 푸터 날짜 | `2026. 12. 22.` 한 줄 유지 |
| 라이브 반영 후 재검수 | 12개 페이지×3뷰포트 라이브 콘솔 오류 0·실패 요청 0·가로 넘침 0, 390px 수정 5개 지점 줄바꿈 육안·텍스트 확인, 전 파일 해시 로컬=라이브 |

`check.json`에 라이브 상태·해시·브라우저 검수 요약, `link-check.json`에 링크·앵커·중복 id·인라인 핸들러 점검 결과를 남겼다.

## 5. 변경 파일

- `assets/css/style.css` — 줄바꿈 균형 규칙 + `.nowrap` 유틸리티 추가
- `index.html` — 푸터 날짜 `<span class="nowrap">` 감쌈
- `guides/store-bep-2026.html` — `그달은` → `그 달은` (본문 + JSON-LD)
- (작업 폴더, 배포 제외) `work/guide-src/store-bep-2026.body.html` 같은 오타 수정
- `review/recheck-2026-12-22/` — 이 기록·스크린샷(`before-390-*` 6장, `after-390-*` 9장)·`link-check.json`

## 6. 참고 (수정하지 않은 것)

- 390px `index.html` 계산 기준 표의 `20%·전통시장은`은 `·` 뒤에서 줄바꿈(한글 타입상 허용되는 자리, 표는 가로 스크롤 컨테이너 안).
- `privacy.html` 외부 링크 2개는 `rel="noopener nofollow"`(보안상 `noopener`가 핵심이며 정책 링크에 `nofollow`는 의도된 값) — 변경하지 않음.
- `guides/store-bep-2026.html` 1번 섹션 제목 "공식은 네 줄입니다" 아래 다섯 번째 줄(`목표 매출`)은 흐린 색의 부가 줄이라 의도된 구성으로 판단, 변경하지 않음.
