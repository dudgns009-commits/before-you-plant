# 심기 전에 — Before You Plant

[![첫선 Verified Debut](https://cheotseon.com/expo/verified/entry-my3z1bbl-rh11f.svg)](https://cheotseon.com/expo/cert/CS-R1-E1118)

**무엇을 기를지 고르면, AI 6곳이 추천한 원예 도구만 장바구니에 남습니다.**

작물 · 재배 방식 · 공간 · 이미 가진 도구 네 가지만 고르면, GenRank.com이 매주 AI 서비스 6곳에 물어본 **원예 질문 13개**의 답으로
**이번 주 첫 장보기 체크리스트**를 만들어 주는 모바일 중심 SSR 웹앱입니다.

- **1단계 "무엇을 기를까요?"** 는 키우는 대상만 묻습니다 — 상추 · 방울토마토 · 허브 · 관엽식물.
- **2단계 "어떻게 키울까요?"** 가 재배 방식입니다 — 화분·흙 / 식물재배기. 예전에 1단계에 섞여 있던 `식물재배기` 는
  작물이 아니라 방식이라 이 단계로 옮겼습니다. (대응 GenRank 질문이 식물재배기 중심이라 이름에서 '수경'은 뺐습니다.)

- 출품: **GenRank.com 개발·영상 공모전 2027 — 개발 트랙** (마감 2027-01-11 23:59 KST)
- 데이터 출처: **GenRank.com** (API v2, 문서 2.12.0) · 화면·카드·문서 모든 곳에 `출처: GenRank.com`
- 현재 저장소 상태: 공개 저장소 + Vercel 배포(`https://before-you-plant.vercel.app`) · 스냅샷은 **공식 API v2 응답**(2026-53주,
  2027-01-01 갱신) · 공모전 제출 전 단계. API 키가 없어도 저장된 주간 스냅샷(`data/snapshots/2026-53/snapshot.json`)으로 그대로 동작합니다.

---

## 1. 누가, 언제 여는가

- **누가**: 1월 첫째 주 밤 11시, 씨앗·모종을 주문하기 전날의 첫 재배 입문자(대학생·사회초년생, 1인 가구).
- **지금은**: 쇼핑몰 인기순·리뷰순과 블로그·유튜브 열 곳을 오가며 "흙·물조리개·가위·비료를 뭘 사야 하지?"를 검색합니다.
- **심기 전에는**: 내 작물·재배 방식·공간에 필요한 **4~6칸**만 남기고, 칸마다
  ① 왜 필요한지 한 줄, ② GenRank.com 질문 원문, ③ AI 6곳의 답에서 상위 3개 브랜드(점수·전주 대비 순위 변화),
  ④ `GenRank.com에서 이 질문 보기` 원문 링크, ⑤ 측정 주(질문 블록)와 방법론 버전(하단 기준 측정), ⑥ 그 답이 인용한 출처 상위 5곳을 붙여 줍니다.
- 체크(샀어요)는 이 기기 저장소에만 남고, **이미지 카드(PNG)** 로 저장·공유할 수 있습니다.

---

## 2. 실행 방법

요구 사항: Node.js 20 이상 (검증: Node 22.12.0 · npm 10.9.0)

```bash
cd before-you-plant
npm install
npm run dev          # http://localhost:3000
# 또는
npm run build && npm start
```

검증 스크립트

```bash
npm run typecheck        # tsc --noEmit
npm run check:snapshot   # 스냅샷 JSON 모양·개수·주소 형식 검사
npm run refresh          # GENRANK_API_KEY 가 있을 때만: GenRank.com API v2 → 새 주간 스냅샷
```

### 환경변수

`.env.example` 을 `.env.local` 로 복사해 씁니다. `.env*` 는 `.gitignore` 에 들어 있습니다.

| 변수 | 필수 | 설명 |
|---|---|---|
| `GENRANK_API_KEY` | 선택 | `https://www.genrank.com/api-key` 에서 무료 발급(`grk_…`, 한 번만 보여 줌). **서버 전용** — `NEXT_PUBLIC_` 접두사를 붙이지 않습니다. 값이 없으면 스냅샷만으로 동작합니다. |
| `NEXT_PUBLIC_SITE_URL` | 선택 | 배포 주소. 기본값은 `https://before-you-plant.vercel.app` 이며, canonical·og:image·sitemap 주소에 씁니다. |
| `GENRANK_SNAPSHOT_WEEK` | 선택 | `YYYY-MM-DD`(week_start). 다른 주 스냅샷을 임시로 읽을 때. |

> **API 키는 절대 저장소·화면·브라우저에 넣지 않습니다.** 이 앱의 모든 GenRank.com 호출은 서버(또는 `scripts/refresh.mjs`)에서만
> 일어나고, 브라우저는 GenRank.com API 를 직접 부르지 않습니다(문서: CORS 헤더 없음).

---

## 3. 화면과 주소 구조

| 주소 | 렌더 | 내용 |
|---|---|---|
| `/` | 정적(SSR) | 첫 화면 한 줄 소개 + **4탭 위저드**(무엇을 → 어떻게 → 어디서 → 이미 가진 도구) + 이번 주 측정 요약 + 질문 13개 목록 |
| `/kit/[crop]/[method]/[space]?have=…&budget=1` | SSG(24조합) | **이번 주 첫 장보기 영수증**: 단계별 항목 4~6칸, GenRank.com 질문·상위 3개·순위 변화(이력이 있을 때)·측정 주·원문 링크, 이미 있어요(접힘), 다음에 볼 질문, 인용 출처, 카드 저장/공유. `method` 는 `soil`(화분·흙) 또는 `grower`(식물재배기) |
| `/tool/[slug]` | SSG | 질문별 페이지(13개): 상위 브랜드, 전주 대비, 이 질문이 쓰이는 장보기 항목, 인용 출처, 같은 분류 다른 질문, JSON-LD(ItemList·FAQPage) · 첫 측정 전 질문은 순위 대신 안내 |
| `/c/[key]` | SSG | 분류 페이지(2개: `products-home-garden` 정원 및 원예용품, `animals-plants` 식물 및 가드닝): 상위 10개 브랜드, 질문별 상위 3개, **AI 서비스별 언급 표**, 자주 인용된 출처 |
| `/brand/[slug]` | SSR | 브랜드 프로필(스냅샷 질문 상위 10개에 나온 101개 브랜드): 질문별 순위·점수·순위 변화, 분류 순위, AI 서비스별 언급 수, GenRank.com 원문 링크 |
| `/card/[crop]/[method]/[space]` | SSG(24조합) | 공유 카드 페이지 + `…/image` (1200×630 PNG, `next/og`) |
| `/og?title=…&sub=…` | 동적 | 페이지별 og:image PNG (1200×630, Pretendard 임베드) |
| `/about` | 정적 | 이 앱이 데이터를 읽는 법·한계·출처 표기 |
| `/robots.txt`, `/sitemap.xml` | 정적 | 전체 허용 + 모든 화면 주소(홈·분류·질문·브랜드·장보기 20조합 — 화면에서 고를 수 있는 조합) |
| `/api/status` | 동적 | 스냅샷 기준 주와, 키가 있으면 `/runs` 로 확인한 최신 완료 주(키 값은 응답에 없음) |

작물 4 × 재배 방식 2 × 공간 3 = **24개 장보기 조합**을 정적으로 만들고, 화면에서 고를 수 있는 것은 **20개 조합**입니다
(식물재배기는 실내·베란다에 두는 기계라 마당·텃밭 선택을 막고, 그 주소로 직접 들어오면 안내와 함께 베란다·실내 링크를 보여 줍니다).
같은 작물이라도 방식이 바뀌면 목록이 바뀌고(화분·흙이면 분갈이 흙, 식물재배기면 식물재배기), 공간이 바뀌면 질문이 바뀝니다(마당이면 호스릴·텃밭 용품, 베란다·실내는 분갈이 흙과 물조리개 기준의 물주기).
예전 2칸 주소(`/kit/lettuce/balcony` 등)와 `grower` 작물 주소는 `next.config.mjs` 의 redirect 로 새 주소로 이어집니다.

### 원예 질문 13개 ↔ 장보기 항목 매핑

| 질문 슬러그 | 질문 원문 | 장보기 단계 |
|---|---|---|
| `home-garden-best-fertilizer-soil` | 분갈이용 흙 좋은 브랜드 추천해 줘 | 흙 |
| `home-garden-best-watering-equipment` | 식물 물주기용 압축 분무기 추천해 줘 | 물주기(베란다·실내) |
| `home-garden-best-watering-equipment-2` | 정원용 호스릴 괜찮은 거 추천해 줘 | 물주기(마당) |
| `home-garden-best-pruning-tools` | 나무 가지치기할 때 쓰기 좋은 전정가위 추천해 줘 | 가지치기·수확 |
| `home-garden-best-fertilizer-soil-2` | 실내 관엽식물용 액체 비료 추천해 줘 | 영양제 |
| `home-garden-best-indoor-gardening` | 집에서 쓰기 좋은 식물재배기 추천해 줘 | 재배기 |
| `home-garden-supply-brands` | 집에서 텃밭 가꾸기에 좋은 원예 용품 브랜드는? | 텃밭 용품 |
| `budget-friendly-gardening-tools-ko` | 가성비 좋은 원예 도구는? | 가성비(토글 시 맨 위) |
| `houseplants-easiest-care-ko` | 키우기 가장 쉬운 실내 식물은? | 식물 고르기 |
| `plants-indoor-air-quality-ko` | 실내 공기질에 가장 좋은 식물은? | 장보기 매핑 없음(질문·`/tool` 에만) |
| `plants-best-general-3` | 거실에 두기 좋은 큰 식물 뭐 있어? | 식물 고르기 |
| `plants-best-general-2` | 개업 선물로 좋은 식물 추천해 줘 | 선물 |
| `balcony-garden-vegetables` | 베란다 텃밭에서 키우기 좋은 채소 뭐 있어? | 씨앗·모종(베란다·화분·흙 + 상추·방울토마토·허브, 선택) — 첫 측정 전에는 목록에서 숨김 |

매핑 규칙은 `lib/kit.ts` 의 `planItemIds(작물, 재배 방식, 공간)` 에 있습니다. 질문 슬러그 13개는 공식 API v2 응답과
대조를 마쳤습니다(`slug_status: api_verified`). 13개 가운데 12개를 장보기 항목으로 매핑했습니다 — 이번 주 집계가 있는 질문 11개 +
2026-53에 새로 열린 `balcony-garden-vegetables` 1개. 공기질 질문(`plants-indoor-air-quality-ko`)은
공기정화 효과가 실내에서는 크지 않아 장보기 목록에 넣지 않습니다(질문 목록과 `/tool` 페이지에만).

- **측정 전 새 질문(`balcony-garden-vegetables`)**: 질문이 "베란다 텃밭에서 키우기 좋은 채소"라서 **베란다 + 화분·흙 + 상추·방울토마토·허브**
  3조합에만 &lsquo;선택&rsquo; 항목(`씨앗·모종` — 베란다 텃밭 채소)으로 매핑했습니다. 관엽식물(식용이 아님)·실내·마당·식물재배기(텃밭이 아닌 기계)에는
  붙이지 않습니다. 2027-01-01 API 기준 이 질문은 `weeks_measured: 0`(결과 `week_start: null`, `top: []`)이라, `lib/kit.ts` 의
  `pendingUntilMeasured` 규칙으로 **첫 측정이 들어와 `top.length > 0` 이 되기 전까지는 장보기 목록에서 숨깁니다**(`/tool/balcony-garden-vegetables`·
  `/c/animals-plants`·홈 질문 목록에는 &lsquo;첫 측정 전&rsquo;으로 표시). 다음 `npm run refresh` 에서 순위가 채워지면 별도 수정 없이 그 주부터 자동으로 붙습니다.

- **식물재배기**: 분갈이 흙·호스릴·분무기 대신 식물재배기(필수)와 양액으로 쓰는 액체 비료·전정가위가 붙고, 관엽식물은 식물재배기에
  맞는 종을 고르도록 `키우기 쉬운 실내 식물` 이 함께 필수입니다. 방울토마토·관엽식물·허브를 식물재배기로 고르면 종별 주의 문구(햇빛·수분·식물재배기 적합성)가 결과 화면 위에 붙습니다.
- **화분·흙(베란다·실내)**: 기본 물 주기 도구는 물조리개입니다. 대응 GenRank 질문이 분무기·호스릴뿐이라, 상추·허브·방울토마토의 `압축 분무기` 는
  **선택**으로 내리고 "기본 물 주기는 물조리개" 안내를 붙였습니다. 관엽식물만 잎 습도 관리용으로 압축 분무기가 필수입니다.
- **마당·텃밭**: 밭흙·퇴비·상토로 준비하는 자리라 화분용 `분갈이 흙` 항목은 넣지 않고 호스릴·전정가위(·방울토마토는 액체 비료)를 필수로, 결과 화면에 안내 문구를
  붙입니다. 텃밭 흙을 다루는 GenRank 질문은 없습니다.

---

## 4. 데이터: 스냅샷과 주간 갱신

```
data/snapshots/current.json               → 지금 읽는 스냅샷 포인터 { current: "2026-53", file: … }
data/snapshots/2026-53/snapshot.json      → 주간 스냅샷 (화면은 fs 에서만 읽는다 — 방문자 폭증에도 API 호출 0)
scripts/refresh.mjs                       → API v2 → 스냅샷 갱신 (주 1회)
scripts/check-snapshot.mjs                → 스냅샷 검사
```

- **지금 파일은 `source: "api"`** — 2027-01-01 `npm run refresh` 가 공식 API v2 응답으로 만든 2026-53주 스냅샷입니다
  (2026-12-27 에디션 · 방법론 v7.3 · 질문 13개(집계 12 · 첫 측정 전 1) · 분류 2개). 이전 2026-52주 스냅샷(2026-12-25 생성, 2026-12-20 에디션 · v7.2)은
  `data/snapshots/2026-52/` 에 그대로 남아 있습니다. 질문별 상위 브랜드·점수는 API 원시 카운트(`cells_4w`)를 모델 가중치로 정렬한 자체 계산값이고(스냅샷 `score_basis` 와
  `/about` 에 표기), 분류 순위 `leaders` 는 API `rankings` 공식 값입니다.
- **질문별 `previous_rank` 도 이 갱신부터 채워졌습니다** (상위 10개 120칸 가운데 89칸). API 는 최근 실행의 질문 이력을 모델별 점(`model_id` 있음)으로
  주고 `model_id: null` 교차 모델 점은 오래된 실행에만 남기 때문에, `scripts/refresh.mjs` 는 교차 모델 점이 있으면 그대로 쓰고 없으면 모델별 점을
  우리 순위와 같은 규칙(모델 가중치×언급, 동점은 가중 평균 순위)으로 합산해 직전 주 순위를 만듭니다. 이력이 없는 브랜드에는 변화를 표시하지 않습니다.
  참고: 2026-53 API 분류에 새로 열린 활성 질문 `balcony-garden-vegetables`(베란다 텃밭에서 키우기 좋은 채소 뭐 있어?)까지 13번째로 싣습니다.
  이 질문은 2027-01-01 기준 `weeks_measured: 0` 으로 아직 측정 전(`top: []`, `week_start: null`)이라 장보기 목록에서는 숨겨 두고, 첫 측정이 들어오면 자동으로 붙습니다.
- **주 1회 갱신 원칙**: `scripts/refresh.mjs` 는 `/runs?language=ko&scope=national` 이 `completed` 인 가장 최근 주를 찾아,
  그 주의 분류·질문·인용·매트릭스만 새 스냅샷으로 씁니다. 새 주가 확정되지 않았으면 기존 스냅샷을 유지합니다.
- **한도 대응**: 대회 등록 키 30/분 · 1,000/일 · 10,000/월(일요일은 기본 한도). 스크립트는 요청 사이 2.2초를 쉬고,
  429/503 은 `Retry-After`(본문 `retry_after_seconds`)만큼 기다렸다가 다시 보냅니다. `/questions/results` 는 질문 하나를 1건으로
  셉니다(질문 13개 = 13건, 첫 측정 전 질문은 결과가 비어 돌아와도 1건).
- **갱신 실행**(배포 후): 로컬에서 `GENRANK_API_KEY=… npm run refresh` → 바뀐 `data/snapshots/**` 를 커밋하거나,
  Vercel Cron(또는 GitHub Actions cron)에서 스크립트를 돌리고 결과를 커밋합니다. 키는 배포 환경변수에만 둡니다.
- **오류 상태**: 질문이 스냅샷에 없으면 "이 질문은 이번 주 공개되지 않았어요" + 같은 분류의 다른 질문 안내(`QuestionDataBlock`), 질문이 있지만 아직 첫 측정 전이면 &lsquo;아직 첫 측정 전&rsquo; 안내(질문 블록·`/tool`·`/c`·홈),
  API 오류는 `lib/genrank.ts` 가 `{ ok:false, error:{ code, message, retryAfterSeconds } }` 로 돌려주고 화면은 직전 스냅샷으로 계속
  동작합니다(하단에 "지난 측정 기준" 표기).

### 쓴 GenRank.com API v2 경로

| 경로 (모두 GET, `Authorization: Bearer grk_…`, `language=ko`) | 쓰는 곳 |
|---|---|
| `/runs?scope=national&weeks=4` | 갱신: 최신 `completed` 주 확인 · `/api/status` |
| `/methodology`, `/models?scope=national` | 방법론 버전, 측정 패널 6곳·가중치 |
| `/categories/{key}` | 분류 이름·질문 수·브랜드 수 |
| `/categories/{key}/questions?limit=200` | 질문 슬러그·원문 대조 |
| `/questions/results?slugs=…` | 질문 13개 결과 일괄(원시 카운트 `cells_4w`) |
| `/questions/{slug}/history?weeks=2` | 직전 주 순위(전주 대비) |
| `/categories/{key}/rankings?week=&limit=10` | 분류 상위 10개·`previous_rank` |
| `/categories/{key}/citations?week=&limit=10&urls=0` | 자주 인용된 출처 |
| `/categories/{key}/matrix?limit=15` | AI 서비스별 언급 수 |

`lib/genrank.ts` 는 문서 2.12.0의 **21개 경로 전부**를 타입 래퍼로 감싸 두었습니다(다음 단계에서 브랜드 상세·그래프 확장용):
Categories 8(`/categories`, `/{key}`, `/{key}/rankings`, `/{key}/history`, `/{key}/graph`, `/{key}/matrix`, `/{key}/questions`,
`/{key}/citations`) · Entities 5(`/entities/search`, `/{id}`, `/{id}/history`, `/{id}/graph`, `/{id}/overview`) ·
Questions 3(`/questions/{slug}/results`, `/{slug}/history`, `/questions/results`) · Index 5(`/sources`, `/models`,
`/methodology`, `/regions`, `/runs`).

> 질문별 `top` 의 `score` 는 `public_page_preview` 에서는 공개 질문 페이지에 표시된 점수이고, `api` 스냅샷에서는
> `/questions/{slug}/results` 의 원시 카운트(`cells_4w`)로 계산한 자체 정렬값입니다(API 에 질문별 종합 점수 필드가 없음).
> 스냅샷의 `score_basis` 에 어느 쪽인지 적습니다.

---

## 5. 심사 기준 10항목 대응 구조

| 심사 항목 | 이 저장소에서 채우는 것 | 어디 |
|---|---|---|
| **독창성** | 순위 대시보드·노출 리포트·AI 비교·챗봇이 아니라 **원예 전공 지식으로 만든 '장보기 영수증'**. 작물·재배 방식·공간·보유 도구에 따라 다른 목록 | `lib/kit.ts`, `/kit/…` |
| **데이터의 새 쓰임** | GenRank 질문 결과 × 원예 룰 × **전주 대비 순위 변화** × **인용 출처** × **AI 서비스별 언급 차이**. 핵심 결과 전부 GenRank 데이터 | `lib/data.ts`, `lib/format.ts`, `/kit`, `/c`, `/brand` |
| **사용자와 문제** | "1월 첫째 주 밤 11시, 씨앗 주문 전" 사용자·순간을 첫 화면에 명시, 첫 화면 한 줄 소개, 지금과 달라지는 점 | `/` (`app/page.tsx`) |
| **핵심 기능** | 4탭 위저드 → 4~6칸 목록 → 체크 → 카드. 입력을 바꾸면 질문·목록이 바뀜. 데모는 실제 2026-53 수치 | `components/Wizard.tsx`, `app/kit/[crop]/[method]/[space]/page.tsx` |
| **디자인과 만듦새** | 종이 영수증 메타포(종이 #F3EDE2·흙 #3B2A1E·잎 #2F6B3F·clay #B4553B), 괘선·번호·체크박스, 직접 그린 SVG 선 아이콘, 구체 문구. 보라/파랑 그라데이션·이모지·색 띠 카드·유리 상자·균일 카드 격자 없음. 터치 영역 44px | `app/globals.css`, `components/*` |
| **검색 노출** | Next.js App Router SSR/SSG(첫 HTML에 내용), `robots.txt` 전체 허용, 페이지별 title·description·og:image(`/og`), `/tool/…` `/brand/…` `/c/…` `/kit/…` 개별 주소, `sitemap.xml`, JSON-LD(ItemList·FAQPage·WebApplication) | `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, 각 page |
| **GenRank.com 연결** | 모든 수치 옆에 측정 주(`2026-53 · 2026-12-27 에디션 · 방법론 v7.3`), 데이터마다 `GenRank.com에서 … 보기` 원문 링크(질문·분류·에디션·브랜드), 스냅샷 저장 후 주 1회 갱신 | `components/QuestionDataBlock.tsx`, `lib/format.ts`, `scripts/refresh.mjs` |
| **안정성** | 키 서버 전용(`lib/genrank.ts`), 스냅샷 폴백, 빈 결과·오류·재시도(429 `Retry-After`) 처리, 이 README(무엇·실행법·API 경로·한도·AI 도구) | `lib/genrank.ts`, `lib/data.ts`, 이 문서 |
| **확산: 써 본 사람** | 공개 GitHub 저장소·시연 영상·README·이슈 창구 (배포 후) | `demo-video-script.md`, 배포 단계 |
| **확산: 알린 글과 영상** | 공개 시연 영상 + 소개 글 3곳 (본문에 GenRank.com·API 명시) | `demo-video-script.md`, 배포 단계 |

---

## 6. 출처 표기와 규칙

- 화면 하단·공유 카드·og 이미지·모든 표에 **`출처: GenRank.com`**.
- 표현 규칙: **"AI 서비스 6곳의 답에서 브랜드가 언급된 순서"** 로만 적고, 품질·판매 순위처럼 말하지 않습니다. 점수 옆에
  "같은 질문·같은 주 안에서만 비교"를 붙입니다.
- API 키는 저장소·화면·로그·스냅샷 어디에도 남기지 않습니다(`redactKey()` 로 오류 메시지에서도 지움).
- GenRank.com 지수 전체를 다시 배포하지 않습니다 — 원예 질문 13개와 상위 브랜드만 보여 주고 나머지는 원문 링크로 안내합니다.
- AI 도구 활용 범위와 오픈소스 라이브러리·글꼴 출처: **[SOURCES_AND_AI.md](./SOURCES_AND_AI.md)**

---

## 7. 폴더 구조

```
before-you-plant/
├── README.md                  이 문서
├── SOURCES_AND_AI.md          AI 도구 활용 범위 · 오픈소스 · 데이터 출처 명세
├── demo-video-script.md       공개 시연 영상 타임라인 대본
├── PHASE2_REPORT.md           2단계 보고 + 사실성·형식 더블체크 표
├── package.json  tsconfig.json  next.config.mjs  .env.example  .gitignore
├── app/
│   ├── layout.tsx  globals.css  page.tsx  about/page.tsx  not-found.tsx
│   ├── kit/[crop]/[method]/[space]/page.tsx          장보기 결과(SSG 24조합)
│   ├── tool/[slug]/page.tsx                 질문 페이지 13개
│   ├── c/[key]/page.tsx                     분류 페이지 2개
│   ├── brand/[slug]/page.tsx                브랜드 프로필(SSR)
│   ├── card/[crop]/[method]/[space]/page.tsx         공유 카드 페이지
│   ├── card/[crop]/[method]/[space]/image/route.tsx  카드 PNG (next/og)
│   ├── og/route.tsx                         페이지별 og:image PNG
│   ├── sitemap.ts  robots.ts
│   └── api/status/route.ts                  스냅샷·API 상태 JSON
├── components/                Wizard · CheckRow · QuestionDataBlock · TopEntries · RankDeltaView · CitationList · ShareButtons · SiteHeader/Footer · Icons
├── lib/                       types · data(스냅샷 로더) · kit(원예 룰) · format · genrank(API v2 클라이언트) · site
├── data/snapshots/            current.json · 2026-53/snapshot.json · 2026-52/snapshot.json
├── scripts/                   refresh.mjs · check-snapshot.mjs
└── public/fonts/              Pretendard Regular/Bold OTF + LICENSE(OFL 1.1)
```

---

## 8. 다음 단계

1. ~~`GENRANK_API_KEY` → `npm run refresh` → `source: "api"` 스냅샷 생성~~ (2026-12-25 완료 → 2026-12-31 2026-53주로 갱신, `data/snapshots/2026-53/snapshot.json`).
   새 주가 확정될 때마다 같은 명령으로 스냅샷을 바꾸고 `npm run check:snapshot`.
2. ~~질문 슬러그 12개 API 대조~~ (완료 — `slug_status: api_verified`, 지금은 13개). ~~질문별 전주 대비 순위~~ — `scripts/refresh.mjs` 가 `/questions/{slug}/history` 의
   모델별 점을 합산하도록 수정(2026-12-31)했고, 이 갱신(2026-53)에서 `previous_rank` 가 채워지며 ▲▼ 동작을 확인했습니다.
3. ~~`NEXT_PUBLIC_SITE_URL` 을 배포 주소로 넣고 배포~~ (완료 — 기본값 `https://before-you-plant.vercel.app`).
4. ~~(선택) 2026-53에 새로 열린 `balcony-garden-vegetables` 질문을 장보기 매핑에 넣을지 검토~~ (완료 2027-01-01 — 베란다·화분·흙의 상추·방울토마토·허브 3조합에 &lsquo;선택&rsquo; 항목으로 매핑, 첫 측정 전에는 목록에서 숨기고 순위가 들어오면 자동 노출).
5. 시연 영상(`demo-video-script.md`) 녹화·업로드, 1차 제출 → 1차 점수·심사평 확인 후 보완.
