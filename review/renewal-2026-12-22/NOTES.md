# 마진노트 메인 UI 리뉴얼 (2026-12-22) — 월급연구소 스타일

- 대상: `projects/boss-calc/index.html` + `assets/css/style.css` + `assets/js/app.js` (계산 로직·수치·SEO 메타·`guides/` 7편·`sitemap.xml`·`robots.txt`·`google*.html` 무변경)
- 커밋: `10f5c0f` (라이브 반영 확인: `https://sgersg-cmd.github.io/margin-note/` HTTP 200, index/css/js 해시 로컬과 일치)

## 한눈에 보는 전후

| 항목 | 전 (영수증·딥그린 테마) | 후 (월급연구소 리포트 테마) |
| --- | --- | --- |
| 첫 화면 높이 (1280) | 6,825px | **1,622px** |
| 첫 화면 높이 (390) | 9,676px | **2,342px** |
| 계산 기준(가이드 3편) | 항상 펼쳐진 채 4,797px (모바일 6,308px) | `계산 기준 자세히 보기` 아코디언에 **기본 접힘** (52px) |
| 관련 정보 글 | 큰 카드 6개 섹션 403px (모바일 998px) | 결과 패널 안 **탭별 추천 글 7개**(2·2·3) + 하단 **정보 글 배너 1줄** |
| 상단 | 용지색 반투명 헤더 | 네이비 `#0F172A` 바 + 인디고 활성 밑줄 + 소개·문의 + 알약 배지 |
| 팔레트 | 용지 `#FAF8F4` · 딥그린 `#1B4332` · 테라코타 `#C85A32` | 슬레이트 `#F1F5F9` · 인디고 `#4338CA` · 잉크 `#0F172A` |
| 결과 패널 | 오른쪽 종이 영수증 카드(바코드·번호·시각) | 흰 리포트 카드의 오른쪽 `.res`(큰 숫자 → 핵심 지표 2칸 → 상세 표 → 인사이트 → 근거 링크 → 추천 글) |
| 입력 | 필드마다 점선 구분·긴 도움말 문단 | 라벨 → 52px 입력 상자 → 빠른 입력 칩, 긴 설명은 한 줄로 축소·가이드로 이동 |
| 배달 메뉴 역산 | 항상 펼쳐짐 | `<details>` 박스로 **기본 접힘**(펼치면 그대로 동작) |
| 서브페이지 | — | 공유 스타일시트만 교체해 같은 팔레트로 자동 통일 (HTML 무수정) |

## 숨기고·줄이고·탭으로 나눈 것

1. **접기**
   - 계산식·예시·표·FAQ 14개·가이드 3편 전체 → `<details class="basis-details" id="basis">` 하나로 접음. 목차·`#guide-*`·`#guides` 앵커로 들어오면 자동으로 펼쳐짐(`app.js`).
   - 배달 탭의 "매장 판매와 같은 돈을 남기려면(배달 메뉴 가격 역산)" → `<details class="subbox">` 기본 접힘.
2. **줄이기**
   - 히어로 메타 3줄 나열 제거, 문단 다듬음("영수증처럼" → "숫자만 넣어 보세요").
   - 필드 도움말 문단을 1~2줄로 축소(과세 유형·수수료율·중개수수료·부가세 등), 상세 설명은 가이드로 이관.
   - 하단 관련 정보 글 6카드 섹션 → 정보 글 배너 1줄 + 탭별 추천 7카드(각 1줄 요약)로 축소.
   - 푸터 3단(footbar+footer-top+note) → 월급연구소식 2단.
   - 배달 탭: 수수료율 2칸·재료 원가/과세 유형을 2열(`f2`)로 묶음. 손익분기: 고정비 4칸 2열(`cost-grid`) + 합계 줄.
3. **탭**
   - 계산기 3종은 기존처럼 탭(01 마진·원가 / 02 배달앱 정산 / 03 손익분기), 탭을 리포트 카드 상단으로 올림. 결과는 오른쪽(모바일은 아래) 패널.
4. **유지(무손상)**
   - 계산 로직·기본값·문구 수치(`app.js`의 계산 함수 무수정 — 해시·아코디언 핸들러만 추가)
   - `head`의 title·description·canonical·OG·twitter·JSON-LD 2개(FAQPage 14문항 = 화면 FAQ 그대로)
   - `guides/` 7편 HTML, `sitemap.xml`, `robots.txt`, `google26ade2fe1e75a23c.html`

## 검증 (전부 로컬 실서버 + Playwright)

- `work/verify-live.py` → **162/162 통과** (디자인 단언을 새 팔레트·구조로 갱신, 계산·수치·키보드·초기화·역산·모바일 넘침 검사는 그대로)
- `work/verify-guides.py` → **609/609 통과** (index의 `#related` 카드 6개 검사를 배너 1개 + 탭별 추천 7개 검사로 갱신)
- `work/verify-seo.py` → **124/124 통과**
- `work/verify_drafts.py` → **186/186 통과** (복사본·11편 기준에서 verify-live 162/162, verify-guides 821/821, verify-seo 168/168)
- 참고: `work/verify.py`는 "사장님 계산기" 시절 구 스크립트(문서에 "구"로 표기)로 리뉴얼 전에도 43/56이었음(계산 로직 변경으로 낡음). `verify-design-v2*.py`는 `work/design-v2-*.html` 시안 전용.
- 라이브: HTTP 200(홈·guides·about·privacy·contact·sitemap·robots·google 파일·css·js·og-image), 콘솔 오류 0·페이지 오류 0·실패 요청 0 (`live-check.json`)

## 스크린샷

- 전: `before-live-d.png`, `before-live-d-full.png`, `before-live-m.png`, `before-live-m-full.png` (리뉴얼 전 라이브)
- 후: `after-live-d.png`, `after-live-d-full.png`, `after-live-d-delivery.png`, `after-live-d-bep.png`, `after-live-d-basis.png`, `after-live-d-basis-full.png`, `after-live-m.png`, `after-live-m-full.png`, `after-live-m-delivery.png`, `after-live-m-bep.png`, `after-live-m-margin.png`
- 서브페이지(공유 CSS로 자동 통일): `after-live-d-guides-index.png`, `after-live-d-guide-article.png`
