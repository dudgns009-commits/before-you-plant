# 2단계 보고 — 「심기 전에」 로컬 선제작 완료 + 사실성·형식 더블체크

- 작성: 2026-12-21 (KST) · 대상: 상사 정영훈 님(@jeongyounghun) 명의 **GenRank.com 개발·영상 공모전 2027 — 개발 트랙**
- 단계: **2단계 (로컬 코드·문서·시연 대본 100% 선제작)** — 계정 가입·GitHub 원격 푸시·외부 배포·임의 제출·이메일 발송·전화 문의 **하지 않음**
- 산출물 위치: `work/contest-remaining-1221/genrank-app/`

---

## 1. 한눈에 보기

| 항목 | 결과 |
|---|---|
| SSR 웹앱 코드 초안 | **완성** — Next.js 15.5.31 App Router + TypeScript, 17개 라우트(정적 8 · SSG 4계열[질문 12·분류 2·카드 15·장보기 15] · SSR 1계열[브랜드 35]) |
| 외부 API 키 없이 동작 | **예** — `data/snapshots/2026-52/snapshot.json` (공개 페이지에서 확인한 실제 2026-52주 수치)으로 홈·장보기·질문·분류·브랜드·카드 PNG·og PNG 전부 동작 |
| 로컬 검증 | `tsc --noEmit` 통과 · `npm run build` 성공(51 페이지) · `npm run check:snapshot` 통과 · `next start` 로 전 라우트 HTTP 확인 |
| 문서 | `README.md` · `SOURCES_AND_AI.md` · `demo-video-script.md` · 이 문서 |
| 금지선 준수 | 가입·푸시·배포·제출·메일·전화 **0건** (키도 없음 — 키 grep 0건) |
| 남은 것 | 상사 계정·문자 인증·API 키 발급 → `npm run refresh`(공식 API 스냅샷) → Vercel 배포 → 시연 영상 녹화 → 제출 |

---

## 2. 생성한 파일 구조

```
work/contest-remaining-1221/genrank-app/
├── README.md                  프로젝트 소개 · 실행법 · 환경변수 · 심사 10항목 대응 · 출처 고지 · API 경로 · 한계
├── SOURCES_AND_AI.md          AI 도구 활용 범위 · 오픈소스/글꼴 목록 · GenRank.com 데이터 출처 명세
├── demo-video-script.md       85초 시연 영상 타임라인 대본 (+ 40점 상한 확인필요 주석)
├── PHASE2_REPORT.md           이 문서 (2종 더블체크 표)
├── package.json  package-lock.json  tsconfig.json  next.config.mjs  .env.example  .gitignore  next-env.d.ts
├── app/
│   ├── layout.tsx             공통 메타데이터(metadataBase·title template·og) · 헤더/푸터
│   ├── globals.css            종이 영수증 디자인 시스템 (색·타입·컴포넌트·모바일 44px)
│   ├── page.tsx               첫 화면: 한 줄 소개 + 3탭 위저드 + 이번 주 측정 + 질문 12개 + JSON-LD
│   ├── kit/[crop]/[space]/page.tsx        장보기 결과 (SSR, have·budget 쿼리)
│   ├── tool/[slug]/page.tsx                질문 페이지 12개 (SSG, ItemList·FAQPage JSON-LD)
│   ├── c/[key]/page.tsx                    분류 페이지 2개 (SSG, 상위 10 + AI 서비스별 언급 표 + 인용 출처)
│   ├── brand/[slug]/page.tsx               브랜드 프로필 (SSR, 한글 슬러그 디코딩)
│   ├── card/[crop]/[space]/page.tsx        공유 카드 페이지
│   ├── card/[crop]/[space]/image/route.tsx 공유 카드 PNG 1200×630 (next/og + Pretendard)
│   ├── og/route.tsx                        페이지별 og:image PNG 1200×630
│   ├── sitemap.ts  robots.ts               검색 노출 (전체 허용, 전 화면 주소)
│   ├── about/page.tsx                      데이터를 읽는 법·한계·출처
│   ├── not-found.tsx
│   └── api/status/route.ts                 스냅샷 주 · (키가 있으면) /runs 최신 완료 주 JSON
├── components/                Wizard(3탭) · CheckRow(localStorage 체크) · QuestionDataBlock(질문+상위3+측정주+링크)
│                              · TopEntries · RankDeltaView(▲▼—) · CitationList · ShareButtons(Web Share/PNG 저장)
│                              · SiteHeader · SiteFooter · Icons(직접 그린 SVG)
├── lib/                       types.ts · data.ts(스냅샷 로더·브랜드 파생) · kit.ts(원예 룰·12질문 매핑·buildKit)
│                              · format.ts · genrank.ts(API v2 클라이언트, 21경로 래퍼, 429/503 Retry-After) · site.ts
├── data/snapshots/
│   ├── current.json                       스냅샷 포인터
│   └── 2026-52/snapshot.json              2026-52주 · 2026-12-20 에디션 · v7.2 (source: public_page_preview)
├── scripts/
│   ├── refresh.mjs                        API v2 → 주간 스냅샷 (2.2초 간격, Retry-After, 파일 2개 갱신)
│   └── check-snapshot.mjs                 스냅샷 모양·개수·주소 형식 검사
└── public/fonts/              Pretendard-Regular.otf · Pretendard-Bold.otf · LICENSE.txt (SIL OFL 1.1)
```

(`node_modules/` 349MB·`.next/` 는 로컬 검증용이며 `.gitignore` 에 들어 있습니다. Node.js 22.12.0 은 워크스페이스 밖 도구 폴더
`work/contest-remaining-1221/_tools/` 에 임시로 내려받아 빌드 검증에만 썼고 산출물에는 포함되지 않습니다.)

---

## 3. 로컬 검증 결과

| 검증 | 명령 | 결과 |
|---|---|---|
| 의존성 설치 | `npm install` | 성공 (next 15.5.31 · react 19.1.0 · typescript 5.9.3 + 타입 3종, 29 패키지) — 초기 15.5.4 는 보안 권고가 떠서 패치판 **15.5.31** 로 올림 |
| 스냅샷 검사 | `npm run check:snapshot` | `OK — 2026-52주 (2026-12-20, v7.2), source=public_page_preview, 질문 12개, 분류 2개, 브랜드 31개` |
| 타입 검사 | `npx tsc --noEmit` | 오류 0 |
| 프로덕션 빌드 | `npm run build` | `✓ Compiled successfully` · `✓ Generating static pages (51/51)` |
| 첫 HTML 내용(SSR) | `next start` 후 `curl /kit/lettuce/balcony?have=soil&budget=1` | 200, 50,066 bytes. `가성비 좋은 원예 도구는?`·`다이소 55.6`·`▲1`·`출처: GenRank.com`(6회)·`2026-52주`(29회) 가 **첫 HTML**에 존재. `have=soil` 이면 분갈이 흙이 빠지고 `이미 있어요` 접힘에 1건 |
| 입력에 따라 결과 변화 | `curl /kit/tomato/yard` · `/kit/foliage/indoor?have=sprayer` · `/kit/grower/yard` | 200 — 각각 다른 질문 조합(마당→호스릴, 관엽·실내→동물·식물 질문 2개 추가 인용 출처 블록) |
| 질문 페이지 | `curl /tool/home-garden-best-fertilizer-soil` | 200. title `분갈이용 흙 좋은 브랜드 추천해 줘 · 심기 전에`, ItemList·FAQPage JSON-LD 2건 |
| 분류 페이지 | `curl /c/products-home-garden` · `/c/animals-plants` | 200 (96KB / 73KB). 상위 10 · 질문별 상위 3 · AI 서비스별 언급 표(6열) · 인용 출처 10 |
| 브랜드 페이지(한글 슬러그) | `curl /brand/가디나`(URL 인코딩) | 200. title `가디나 — GenRank.com 2026-52주 원예 질문 순위 · 심기 전에`, og:image, `출처: GenRank.com` |
| 공유 카드 PNG | `curl …/card/lettuce/balcony/image?have=soil&budget=1` | 200 `image/png` 67,392 bytes · **1200×630 RGBA** — 이미지 열어 확인: 항목 5줄·남은 것 개수·`출처: GenRank.com`·Pretendard 한글 정상 |
| og 이미지 PNG | `curl /og?title=심기 전에&sub=이번 주 첫 장보기` | 200 `image/png` 20,214 bytes · **1200×630** — 이미지 열어 확인 |
| sitemap / robots | `curl /sitemap.xml` · `/robots.txt` | 200 `application/xml`(13KB) · 200 `text/plain`(`Allow: /`, sitemap·host) |
| 상태 API | `curl /api/status` | 200 JSON — 키 미설정 시 `live.skipped` 안내, 스냅샷 주 2026-52 |
| 없는 주소 | `curl /nope` | 404 (한국어 안내 페이지) |
| 키 노출 | `grep -rn "grk_[A-Za-z0-9]{10,}"` (node_modules·.next 제외) | 0건 — `.env.example` 에 빈 값만 |
| 이미지 시각 확인 | 카드 PNG·og PNG `read_file` | 둘 다 정상 렌더링(레이아웃·한글 글꼴·출처 표기 확인) |
| **미검증** | 실기기 모바일 화면·실브라우저 인터랙션(탭 클릭·체크 유지·Web Share) | 로컬 서버(127.0.0.1)는 원격 브라우저 세션에서 열 수 없어 **미확인** — 배포 후 모바일 실기기로 확인 필요 |
| **미검증** | `scripts/refresh.mjs` 실호출 | API 키가 없어 실행하지 못함(키 넣고 첫 호출 시 질문 슬러그 12개·`model_id` 대조 필요) |

---

## 4. 더블체크 ① 현실성·사실성 (공식 근거 대조)

근거 약칭: **요강** = `work/contest-remaining-1221/video-dev/genrank-2027.md`(2026-12-21 `/ko-kr/contest` 열람 정리) ·
**API문서** = `work/contest-remaining-1221/video-dev/src/genrank-api-docs.md`(2.12.0 사본) · **공개페이지** = 2026-12-21 직접 열람한
GenRank.com 공개 페이지.

| # | 확인한 주장·수치 | 공식 근거 | 대조 결과 | 판정 |
|---|---|---|---|---|
| 1 | 공모전명 "GenRank.com 개발·영상 공모전 2027" · 주최 ㈜어크로스 · 마감 2027-01-11 23:59 · 발표 2027-01-19 · 인기상 집계 2027-01-15 18:00 | 요강 §1-1 | 그대로 일치, 마감 D-21(12-21) | **일치** (제출 전 재확인) |
| 2 | 상금: 트랙별 500만(1위 300·2위 100·3위 50·인기상 50) | 요강 §1-1 | 일치 | **일치** |
| 3 | 심사: 최종 100점 = AI 심사 60 + 이재홍 대표 40, 항목 10개×10점, 예선 1차 점수 80점 만점 | 요강 §1-3 | 일치, README 5장 대응표를 10항목 그대로 사용 | **일치** |
| 4 | 2026-12-21 개정: **영상 트랙** AI 제작물 1차 점수 40점 상한(화면 녹화·목소리 녹음 포함) | 요강 §1-4·§1-7 | 일치. **개발 트랙 시연 영상 적용 여부는 명시 없음** | 일치 / 적용 범위 **확인필요**(대본 상단 주석 유지) |
| 5 | 개발 트랙 제출물 4종: 배포 주소 · GitHub 공개 저장소 커밋 · 공개 시연 영상 · 이름·설명 (+소개 글 3개까지) | 요강 §1-3 | 일치. 로컬 단계라 ①~③ 미확보 | 일치 / ①~③ **확인필요**(계정 후) |
| 6 | 예선 기준 5개: 배포 열림·커밋 열림·영상 공개·GenRank API 사용·화면 "출처: GenRank.com" | 요강 §1-3 | 5번째 항목 화면 표기 구현 완료 | 5번째 **PASS** / 나머지 **확인필요** |
| 7 | 원예 질문 **12개** = 정원 및 원예용품 8 + 식물 및 가드닝 4 | 공개페이지(`/ko-kr/c/products-home-garden`, `/ko-kr/c/animals-plants`) | 질문 원문 12개·개수(8/4) 일치. 브랜드 수 461/89 일치 | **일치** |
| 8 | 질문 슬러그 12개 (`home-garden-best-fertilizer-soil` 등) | 공개페이지 질문 URL `/ko-kr/q/<slug>` 12개 | 12개 모두 공개 URL 에서 확인 | **공개 URL 기준 일치** / API문서 예시와 형식 동일, 실제 API 응답 대조는 **키 발급 후 확인필요** |
| 9 | 질문별 상위 3개·점수·2026-51주 대비 순위 (예: 분갈이 흙 1 거목산업사 17.9 ▲1, 2 Floragard 13.0 ▼1, 3 어플라워가드닝 6.8 ▲1) | 공개페이지 질문 12개 + 각 질문 4주 순위표 | 스냅샷 값과 페이지 표시 값 일치(12개 질문 전수 옮김) | **일치(공개 페이지)** / API `/questions/results` 값과 다를 수 있어 키 후 대조 필요 |
| 10 | 분류 상위 10개·점수·전주 대비 (예: 정원 1 LG 틔운 미니 89.3, 2 다이소 78.4 …) | 공개페이지 두 분류 | 스냅샷과 일치 | **일치** |
| 11 | 인용 출처 상위 10개 (정원: blog.naver.com 10, youtube.com 10, news.jkn.co.kr 9 … / 식물: blog.naver.com 12, cafe.naver.com 4 …) | 공개페이지 두 분류 "자주 인용된 출처" | 스냅샷과 일치 | **일치** |
| 12 | AI 서비스별 언급 수 15개 브랜드×6곳 (정원 답변 32개·식물 답변 16개, 2026-49~52) | 공개페이지 두 분류 "AI 서비스별 언급" | 스냅샷과 일치 | **일치** |
| 13 | 측정 주 2026-52주 · 에디션 2026-12-20 · 방법론 v7.2 · 전주 v7.1 · 패널 6곳(ChatGPT 25·네이버 AI 브리핑 23·Claude 19·Gemini 16·구글 AI 개요 9·네이버 AI탭 8%) | 공개페이지 + 요강 §1-6 | 일치. v7.1→v7.2 는 마이너 변경이라 비교 가능(API문서 Conventions) | **일치** |
| 14 | API v2 엔드포인트 **21개** (Categories 8 · Entities 5 · Questions 3 · Index 5), 전부 GET | API문서 "## Endpoints" | 8+5+3+5 = 21, `lib/genrank.ts` 래퍼 개수와 일치 | **일치** |
| 15 | 인증 `Authorization: Bearer grk_…` + `language` 필수, CORS 헤더 없음 → 서버 호출, 주간 에디션 일요일 00:00 KST, 429/503 `Retry-After` | API문서 Quick start·Limits·Conventions | 클라이언트에 그대로 구현 | **일치** |
| 16 | 한도: 대회 등록 키 30/분·1,000/일·10,000/월(일요일 기본 한도, 결과 발표일까지) | API문서 Changelog 2.11.2 + 요강 §1-2 | 갱신 스크립트 2.2초 간격·`Retry-After` 대기로 대응 | **일치** |
| 17 | `/questions/results` 는 질문 하나를 1건으로 셈 | API문서 Limits | 질문 12개 일괄 호출 = 12건으로 계산됨 | **일치** |
| 18 | 질문별 종합 점수 필드는 API 응답에 없음(원시 카운트 `cells_4w` 만 제공) | API문서 `QuestionResultsResponse`·"Scores and ranks" | 그래서 `refresh.mjs` 는 가중 언급 수로 자체 정렬하고 `score_basis` 에 명시. 미리보기 스냅샷은 공개 페이지 점수 사용 | 설계로 구분 표기 |
| 19 | 측정 패널의 `model_id` 문자열(예: `openai/…`) | 공개 페이지에는 표시 이름만 있음 | 스냅샷 `panel.key` 는 표시용 로컬 키, `model_id` 는 비움 | **유저 확인/보정 필요** (`/models` 응답으로 확정) |
| 20 | 원예 룰(작물·공간별 필요 단계)의 학술·공공 근거 링크 | 요강 1단계 기획안에 "구현 시 확인 필요"로 남아 있던 항목 | 이번 코드에는 근거 링크를 넣지 않고 `/about` 에 "우리 편집 기준, GenRank 공식 안내 아님"으로 명시. `lib/kit.ts` 의 `why` 문장은 일반 원예 상식 수준 | **보정 필요** (공개자료 인용 시 출처 추가) |
| 21 | 배포 주소 · GitHub 저장소 주소 | — | `lib/site.ts` 기본값 `https://simgi-jeone.vercel.app` 는 **자리표시자**(아직 아무것도 배포 안 함) | **유저 확인/보정 필요** (배포 후 `NEXT_PUBLIC_SITE_URL`) |
| 22 | 상사 Google(`dudgnsdydsh17@gmail.com`?)·GitHub·Vercel 계정 보유 여부 | 요강 §1-8 미확인 항목 | 이번 단계에서 조회·가입하지 않음 | **유저 확인 필요** |

---

## 5. 더블체크 ② 공식 양식·형식 (제출·심사 조건별)

| # | 요구(공식 요강·심사 항목) | 구현·확인 내용 | 판정 |
|---|---|---|---|
| 1 | 누구나 열 수 있게 **배포한 주소** (예선 기준) | 로컬 빌드·`next start` 확인만. 배포는 금지선이라 안 함 | **확인필요** (계정·배포 후) |
| 2 | **GitHub 공개 저장소의 커밋 주소** (예선 기준) | 로컬 폴더에 git init·원격 푸시 안 함. `.gitignore` 에 `node_modules`·`.next`·`.env*` | **확인필요** (계정 후) |
| 3 | **시연 영상 공개 주소**(YouTube 등) | `demo-video-script.md` 85초 타임라인·자막·설명문·체크리스트 완성. 영상 파일은 아직 없음 | **확인필요** (녹화·업로드 후) |
| 4 | 작품 이름과 설명 | 이름 **심기 전에**, README 첫 줄 소개·설명 초안 있음 | **PASS**(초안) |
| 5 | 화면에 **"출처: GenRank.com"** (예선 기준·심사 "GenRank.com 연결") | 푸터(모든 페이지) · 질문 블록 측정 주 줄 · 공유 카드 PNG · og PNG · `/about` — curl 로 6회 이상 확인 | **PASS** |
| 6 | 모든 수치 옆 **측정 주 표기** | `QuestionDataBlock`·`TopEntries` 옆 `2026-52주 · 2026-12-20 에디션 · 방법론 v7.2`, 분류·질문·브랜드 페이지 상단 배지 | **PASS** |
| 7 | 데이터가 나온 **GenRank.com 페이지 링크** | 질문(`/ko-kr/q/<slug>`)·분류(`/ko-kr/c/<key>`)·에디션(`/ko-kr/w/2026-52/c/<key>`)·브랜드(`/ko-kr/e/<slug>`) 링크 전 항목에 배치 | **PASS** |
| 8 | AI 추천 순위를 **품질·판매 순위처럼 말하지 않기** | "AI 서비스 6곳의 답에서 브랜드가 언급된 순서", "품질·판매 순위가 아닙니다", "같은 질문·같은 주 안에서만 비교" — 화면·카드·og·문서 전부 동일 문구 | **PASS** |
| 9 | **AI 도구** 출처와 쓴 범위 표기 (규칙) | `SOURCES_AND_AI.md` 1장(AI 코딩 도우미가 한 일·사람이 정한 것·AI 그림/음성 없음) + README·작품 설명 초안 반영 | **PASS** |
| 10 | **오픈소스 라이브러리·글꼴** 출처 표기 | `SOURCES_AND_AI.md` 2장 표 + `package-lock.json` + `public/fonts/LICENSE.txt`(Pretendard OFL 1.1) | **PASS** |
| 11 | **저장소에 API 키를 올리지 않음** (심사 "안정성") | `.env.example` 빈 값만 · `.gitignore` 에 `.env*` · 키 grep 0건 · `lib/genrank.ts` 는 `process.env.GENRANK_API_KEY` 만 읽고 오류 메시지에서 `redactKey()` | **PASS** |
| 12 | **검색 노출**: robots 차단 없음, 첫 HTML에 내용(SSR/SSG) | `robots.ts` 전체 허용 · `curl` 첫 HTML 에 질문·순위·`출처: GenRank.com` 존재(50KB) | **PASS**(로컬 기준, 배포 후 재확인) |
| 13 | 페이지마다 **title · meta description · og:image** | `pageMetadata()` + `generateMetadata` 를 홈·질문·분류·브랜드·장보기·카드·about 전부에 적용. `curl` 로 `<title>`, `og:image`(인코딩된 `/og?…`) 확인. og PNG 1200×630 정상 | **PASS** |
| 14 | **브랜드·카테고리·질문마다 따로 열리는 주소** | `/brand/[slug]`(35개) · `/c/[key]`(2개) · `/tool/[slug]`(12개) + `/kit/[crop]/[space]`(15조합) · sitemap 등재 | **PASS** |
| 15 | 디자인과 만듦새: 금지 패턴(보라/파랑 그라데이션·이모지·색 띠 카드·유리 상자·균일 카드 격자) 없음 | CSS 전수 점검: `gradient`·`backdrop-filter` 0건, 이모지 0개(아이콘은 직접 그린 SVG), 영수증 괘선·점선 구분·번호 구조 | **PASS**(코드 기준) |
| 16 | 휴대폰에서 읽히고 누를 수 있음(터치 44px) | `--tap: 44px` 를 버튼·탭·체크박스·푸터 링크·링크형 버튼에 적용, 360px 기준 미디어쿼리 | **PASS**(CSS) / 실기기 확인 **확인필요** |
| 17 | 빈 결과·느린 응답·API 오류 안내 ("안정성") | 질문 미공개 시 "이 질문은 이번 주 공개되지 않았어요" + 대체 질문 링크, `genrankGet` 이 타임아웃·429·503·오류를 구조화해 반환, 화면은 스냅샷으로 계속 동작 | **PASS**(코드) / 실제 오류 상황 실험은 **확인필요** |
| 18 | README: 무엇인지·실행 방법·쓴 GenRank.com API 경로 | `README.md` 1·2·4장(API 경로 표 9행 + 래퍼 21경로) | **PASS** |
| 19 | 응답을 저장해 두고 주 1회 갱신 | `data/snapshots/` fs 렌더(방문자 API 호출 0) · `scripts/refresh.mjs` `/runs` completed 확인 후 갱신 | **PASS**(코드) / 실호출 **확인필요** |
| 20 | 소셜 미디어 소개 글(최대 3개) | 대본 설명문 초안만 있음 | **확인필요**(배포 후) |
| 21 | 스타·조회·좋아요 조작 금지 | 조작 없음(아직 아무것도 게시 안 함) | **PASS** |

---

## 6. 상사 확인·보정이 필요한 것 (키 발급·배포 직후)

1. **`GENRANK_API_KEY` 발급** → `.env.local` 에 넣고 `npm run refresh` → 질문 슬러그 12개·`model_id`·질문별 상위 브랜드가 공개 페이지 값과
   같은지 첫 호출로 대조(다르면 `lib/kit.ts` 슬러그·`score_basis` 문구 조정).
2. **`NEXT_PUBLIC_SITE_URL`** 을 실제 배포 주소로. (현재 `https://simgi-jeone.vercel.app` 는 자리표시자)
3. **원예 룰 근거 자료**: `why` 문장에 공개 자료(농촌진흥청 농사로 등) 링크를 붙일지 결정 — 붙이면 출처 표기.
4. **시연 영상**: 대본대로 녹화·업로드(공개), 설명란에 배포·저장소 주소와 GenRank.com API 명시.
5. **운영진 문의(선택)**: 개발 트랙 시연 영상에 영상 트랙 40점 상한이 적용되는지 — `hello@genrank.com`.
6. **계정**: GenRank 등록(Google 로그인 + 문자 인증), GitHub 공개 저장소, Vercel, YouTube.

---

## 7. 이번 단계에서 하지 않은 일 (금지선)

- 계정 가입·로그인·문자 인증 0건 · GitHub 원격 푸시 0건 · Vercel 등 외부 배포 0건 · 공모전 제출 0건 · 이메일·전화 문의 0건.
- API 키 발급 시도 없음(키가 없어 `refresh.mjs` 는 실행하지 않았고, 스냅샷은 공개 페이지 열람값으로 만들었습니다).
