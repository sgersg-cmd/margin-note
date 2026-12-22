# 마진노트 (Margin Note)

카페·음식점·소매점 사장님을 위한 무료 계산기 3종과 사장님 장부 정보 글 6편입니다. 빌드 도구 없이 HTML/CSS/JS만으로 동작하는 정적 사이트라 GitHub Pages나 Cloudflare Pages에 폴더째 올리면 바로 서비스됩니다.

- **마진·원가**: 판매가에서 부가세·카드 수수료·원가를 뺀 건당 실수익, 실마진율, 원가율
- **배달앱 정산**: 중개수수료·결제수수료·점주 배달비와 그 부가세(별도 10% 추가/이미 포함 선택)를 뺀 통장 실수령액, 원가·매출 부가세까지 뺀 최종 순이익, 배달 메뉴 가격 역산
- **손익분기(BEP)**: 월 고정비로 월·일 최소 매출과 하루 필요 주문 수
- **정보 글 6편**: 배달앱 실정산 구조, 식재료 원가율, 손익분기(BEP), 부가세·카드수수료 통장 쪼개기, 주휴수당 포함 알바 인건비, 오픈 초기 할인·쿠폰

디자인은 마진노트의 원래 딥그린 원장·영수증 테마입니다 — 연베이지 용지 `#FAF8F4` · 딥그린 `#1B4332` / `#2D6A4F` · 테라코타 `#C85A32` · 잉크 `#1C1917`. 상단 바는 용지색 바탕에 얇은 하단선과 딥그린 밑줄이고, 흰 카드 안에 계산기 탭 3개가 들어갑니다. 왼쪽은 핵심 입력만 두고(빠른 입력 칩은 입력 상자 바로 아래) 오른쪽은 용지색 결과 패널의 큰 결과 숫자·핵심 지표·영수증식 상세 표·추천 글로 정리합니다. 공식·예시·FAQ·가이드 3편은 카드 아래 '계산 기준 자세히 보기' 아코디언에 접어 두고, 정보 글은 배너 한 줄로 연결합니다. 서브페이지(정보 글·소개·문의·개인정보)도 같은 팔레트를 씁니다. 화면 문구는 일반 계산기처럼 짧게 유지하고, 반복되는 기준·참고 고지는 푸터에 한 번만 둡니다.

## 파일 구성

```
index.html                    계산기 3종(탭) + 접힌 계산 기준(가이드 3편) + 정보 글 배너 + 탭별 추천 글
about.html                    소개 (계산 기준, 운영 원칙)
privacy.html                  개인정보처리방침 (AdSense 대비 광고·쿠키 조항 포함)
contact.html                  문의
guides/index.html             정보 글 전용 목록 페이지 (상단 '정보 글' 메뉴가 연결됨)
guides/delivery-settlement-2026.html   배달앱 수수료·배달비·결제수수료 실정산 구조 총정리
guides/food-cost-ratio-2026.html       카페·음식점 적정 식재료 원가율 30~35% 맞추는 계산법
guides/store-bep-2026.html             월세·인건비 반영한 우리 매장 손익분기점(BEP) 매출 잡는 법
guides/vat-card-set-aside-2026.html    카드수수료·부가세 미리 떼어 놓는 사장님 통장 쪼개기 기준
guides/weekly-holiday-pay-2026.html    주휴수당 포함 알바 시급 실제 인건비 계산법 (2026년 최저임금 기준)
guides/opening-discount-2026.html      오픈 초기 할인·쿠폰 이벤트, 마진 남기면서 돌리는 기준
assets/css/style.css           디자인 (헤더 2줄 모바일 메뉴·상단 여백 변수 --top-gap·정보 글 스타일 포함)
assets/js/app.js               계산 로직 (부가세·프리셋·포맷팅 전부 여기)
assets/fonts/                  Pretendard 서브셋 woff2 (OFL, 자체 호스팅)
assets/og-image.png            공유 미리보기 이미지 (1200×630)
favicon.svg
robots.txt
sitemap.xml                    계산기·정보 글 7개 페이지 포함
work/                          검증 스크립트·스크린샷·정보 글 원본 조각 (배포에는 올리지 않아도 됩니다)
  verify-live.py               계산기 3종·브랜드·팔레트·반응형 검증
  verify-guides.py             정보 글 목록·6편·정보 글 배너·탭별 추천 글·헤더 상단 여백·가로 넘침 검증
  verify-seo.py                기술 SEO 검증 (FAQPage·BreadcrumbList·소셜 메타·서브 JSON-LD·제목·sitemap)
  build_guides.py              work/guide-src/*.body.html → guides/*.html 생성
  guide-src/                   정보 글 본문 조각 (수정 후 build_guides.py 실행)
```

## 로컬에서 보기

```bash
cd projects/boss-calc
python3 -m http.server 8000
# http://localhost:8000
```

`file://`로 열어도 동작하지만, 폰트 preload 경고가 뜰 수 있어 로컬 서버를 권합니다.

## 검증

```bash
python3 work/verify-live.py     # 계산기·기존 화면
python3 work/verify-guides.py   # 정보 글·헤더·여백·관련 글 박스 (Playwright)
python3 work/verify-seo.py      # FAQPage·BreadcrumbList·소셜 메타·서브 JSON-LD·sitemap
```

`verify-seo.py`는 홈·정보 글 6편의 FAQPage 구조화 데이터가 화면 FAQ 문답과 100% 같은지, 정보 글 6편의 BreadcrumbList가 화면 빵부스러기와 같은지, 전 페이지의 `twitter:description`·`og:image:alt`, 서브 3종의 AboutPage/ContactPage/WebPage JSON-LD, `guides/index.html` 제목 길이, `sitemap.xml` 11개 URL과 파일 일치를 확인합니다. 정보 글 본문의 FAQ를 고칠 때는 `build_guides.py`가 FAQPage를 본문에서 자동으로 다시 만들므로 `python3 work/build_guides.py`만 다시 실행하면 됩니다.

Playwright(Chromium)로 계산기 결과를 파이썬이 독립 계산한 값과 비교하고, 탭 전환·키보드 이동·콤마 포맷·초기화·역산·칩 버튼을 확인합니다. `verify-guides.py`는 전 10개 페이지(`index`, `guides/index`, 정보 글 6편, `about`, `privacy`, `contact`)를 데스크톱 1280px와 모바일 390px·320px에서 열어 다음을 검사하고 `work/`에 스크린샷을 저장합니다.

- 상단 메뉴 5개(데스크톱 전체 라벨·모바일 짧은 라벨), `정보 글` href와 활성(on) 상태
- 헤더 위쪽 여백(데스크톱 14px·모바일 16px), 모바일 2줄 헤더(브랜드·배지 1행 / 메뉴 2행)
- 메인 `.hero`와 모든 서브페이지 `.wrap.page`의 헤더 아래 여백 동일(`--top-gap` 28px / 모바일 22px)
- 데스크톱·모바일 390·320px 가로 넘침 0, 화면 밖 요소 0, 메뉴 항목 겹침 없음
- 정보 글 6편: 제목·메타·canonical·JSON-LD Article, h2 5개 이상, 표·계산식·체크리스트(5개 이상)·FAQ(4개 이상)·CTA·가정 박스, 서로 다른 매장 예시, 본문 중복 문장 없음
- 메인 정보 글 배너(1개)·탭별 함께 보면 좋은 글(7개)·접힌 계산 기준 아코디언·링크 200
- 콘솔 오류·JS 오류·실패한 요청 0건

결과는 `work/verify-live-report.json`, `work/verify-guides-report.json`에 저장됩니다. 정보 글 본문을 고칠 때는 `work/guide-src/{슬러그}.body.html`을 수정한 뒤 `python3 work/build_guides.py`로 다시 만드세요.

## 배포

**GitHub Pages** — `https://sgersg-cmd.github.io/margin-note/` (저장소 `sgersg-cmd/margin-note`, `main` / `/ (root)`, 2026-12-21 첫 배포). `work/`는 `.gitignore`로 제외합니다.

첫 배포 때 `canonical`·`og:url`·`og:image`·`twitter:image`·JSON-LD·`sitemap.xml`·`robots.txt`·푸터 도메인 표기를 모두 `https://sgersg-cmd.github.io/margin-note` 기준으로 바꿨습니다. 도메인을 사서 연결하면 아래 표를 따라 실제 도메인으로 바꿉니다.

**Cloudflare Pages**: 저장소를 연결하고 빌드 명령은 비워 둔 채 출력 디렉터리를 루트(`/`)로 지정하면 됩니다. 프레임워크 없이 그대로 배포됩니다.

## 도메인을 연결한 뒤 바꿀 곳

브랜드는 마진노트로 바꿨지만 도메인은 아직 정하기 전이라, 2026-12-21 첫 배포부터 GitHub Pages 주소 `https://sgersg-cmd.github.io/margin-note`를 기준으로 맞춰 두었습니다. 문의 이메일은 실제 주소 `sgersg@naver.com`입니다. 도메인을 정하면 아래를 한 번에 바꿉니다.

| 파일 | 바꿀 값 |
| --- | --- |
| `index.html`, `about.html`, `privacy.html`, `contact.html`, `guides/*.html` | `<link rel="canonical">`, `og:url` |
| `index.html` | JSON-LD의 `url`, 푸터 하단(footer-note)의 도메인 표기 |
| `robots.txt` | `Sitemap:` 주소 |
| `sitemap.xml` | 각 `<loc>` |
| 모든 페이지 | `og:image`, `twitter:image` 주소 |

## AdSense 신청 전에

1. 도메인 연결 후 2~3주 운영하며 색인을 만듭니다. (계산기 3종 + 가이드 3편이 `index.html`에, 정보 글 6편이 `guides/` 아래에 있습니다)
2. Search Console에 사이트와 `sitemap.xml`을 등록합니다.
3. `index.html`과 `guides/*.html` `<head>`의 AdSense 주석을 풀고 `ca-pub-XXXXXXXXXXXXXXXX`을 본인 게시자 ID로 바꿉니다. 광고 단위는 계산기 리포트 카드 아래·정보 글 본문 중간이 계산·읽기를 방해하지 않습니다.
4. `privacy.html` 3항(쿠키·제3자 광고)은 광고 게재를 시작해도 그대로 두면 됩니다. 광고가 실제로 붙은 뒤 문구를 지우면 정책 위반이 됩니다.
5. 문의 이메일은 `sgersg@naver.com`으로 바꿔 두었습니다(2026-12-18). AdSense 심사에서 확인하는 항목입니다.

## 숫자를 고칠 때

- 부가세 비율(일반 10/110, 간이 업종별 부가가치율 기본 15% → 매출의 1.5%): `assets/js/app.js` 상단 `VAT`·`SIMPLE_RATE_DEFAULT`와 `taxRate()`
- 계산기 기본값: `DEFAULTS` (간이과세 부가가치율 `m-simple-rate`·`d-simple-rate` 기본 15)
- 배달앱 수수료·배달비 부가세: `d-fee-vat` 라디오(`exclusive` 별도 10% 추가 기본, `included` 이미 포함)
- 배달앱 프리셋 요율: `PLATFORM_FEES` (`baemin1`, `coupang`, `yogiyo`)
- 요율 표·설명 문구: `index.html`의 `guide-delivery` 섹션, 정보 글 본문은 `work/guide-src/`
- 상단 여백: `assets/css/style.css`의 `--top-gap` (데스크톱 28px, 모바일 22px), 헤더 `.wrap.hdr-in` 패딩
- 정보 글 목록·관련 글 카드 순서·기준일: `work/build_guides.py`의 `META`와 `PUBLISHED`/`UPDATED` 날짜

요율과 세율은 바뀌므로, 값을 고치면 각 페이지의 “최근 고친 날”과 `about.html`의 기준 시점, `sitemap.xml`의 `lastmod`도 같이 바꿔 주세요.

## 아직 남은 일

- 실제 광고 슬롯 삽입, 방문자 분석(GA4 등) — 지금은 넣지 않았습니다.
- 도메인 구입·연결(연 1만 원대) 후 `https://sgersg-cmd.github.io/margin-note` 주소를 실제 도메인으로 교체
