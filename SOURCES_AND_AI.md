# AI 도구 · 오픈소스 · 데이터 출처 명세

GenRank.com 개발·영상 공모전 2027 규칙: "남의 코드, 음악, 그림과 **AI 도구를 썼다면 출처와 쓴 범위**를 적습니다."
이 문서는 「심기 전에」에 무엇을 어떤 도구로, 어디까지 만들었는지 그대로 적습니다.

- 작품: **심기 전에 (Before You Plant)** — GenRank.com 개발 트랙
- 작성 기준: 2026-12-21 (KST) · 2단계 로컬 선제작 시점 · 2026-12-31 분류 분리(작물/재배 방식)·마감 수정·2026-53 스냅샷 갱신 · 2027-01-01 13번째 질문(`balcony-garden-vegetables`) 매핑·스냅샷 재생성
- 데이터 출처 표기: **출처: GenRank.com**

---

## 1. AI 도구 활용 범위

| 도구 | 만든 주체 | 쓴 범위 | 쓰지 않은 것 |
|---|---|---|---|
| **AI 코딩 도우미(상사의 개인 비서 Pickle · 나무)** — 에이전트형 코딩 AI(코드 작성·명령 실행·문서 작성) | 상사 정영훈 님의 위임을 받아 동작 | ① 공모전 요강·API 문서 정리 ② 기획안(「심기 전에」 콘셉트·매핑 규칙 초안) ③ **코드 초안 전체**(Next.js 페이지·컴포넌트·CSS·스크립트) ④ 화면 문구·README·본 문서 초안 ⑤ 공개 페이지에서 확인한 수치를 스냅샷 JSON 으로 옮기는 작업 ⑥ 시연 영상 대본 초안 | AI 그림·사진·음성·음악 생성물은 이 작품에 **하나도 없습니다**. 로고·아이콘(`components/Icons.tsx`)은 손으로 쓴 SVG 선, 공유 카드·og 이미지는 `next/og` 코드가 실제 데이터로 그립니다. |

**사람이 정한 것(상사 정영훈 님)**

- 원예 룰의 뼈대: 원예환경시스템 전공·시설원예 실습 경험에서 나온 "작물·공간별로 무엇이 먼저 필요한가" 판단과 매핑 규칙.
- 계정·인증·배포·최종 제출 여부 결정, 제출 전 검수.
- (2단계 현재) 위 항목 중 계정·배포·제출은 아직 진행하지 않았습니다.

**규칙 준수 확인**

- 다른 공모전 수상작·의뢰작·협찬작을 쓰지 않았습니다.
- 남의 코드를 복사하지 않았고, 아래 오픈소스 라이브러리·글꼴만 라이선스에 따라 씁니다.
- AI 도구를 썼다는 사실과 범위를 이 문서·README·작품 설명에 그대로 적습니다.

---

## 2. 오픈소스 라이브러리와 글꼴

직접 의존성(`package.json`, `package-lock.json` 에 버전 고정)

| 이름 | 버전 | 라이선스 | 출처 | 쓰이는 곳 |
|---|---|---|---|---|
| Next.js | 15.5.31 | MIT | https://github.com/vercel/next.js | App Router SSR/SSG, `next/og` 이미지 생성 |
| React / React DOM | 19.1.0 | MIT | https://github.com/facebook/react | 화면 컴포넌트(위저드·체크·공유 버튼) |
| TypeScript | 5.9.3 | Apache-2.0 | https://github.com/microsoft/TypeScript | 타입 검사(빌드 도구) |
| @types/node, @types/react, @types/react-dom | 22.10.2 / 19.1.0 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped | 개발용 타입 정의 |

Next.js 가 함께 설치하는 하위 의존성(SWC 바이너리, `sharp`, `satori`/resvg 기반 `next/og` 등)은 Next.js 의 라이선스·고지
파일에 따릅니다. 별도 아이콘 세트·UI 키트·CSS 프레임워크(Tailwind 등)·차트 라이브러리는 쓰지 않았습니다.

글꼴

| 이름 | 버전 | 라이선스 | 출처 | 파일 |
|---|---|---|---|---|
| Pretendard | v1.3.9 (정적 OTF: Regular·Bold) | SIL Open Font License 1.1 | https://github.com/orioncactus/pretendard | `public/fonts/Pretendard-Regular.otf`, `Pretendard-Bold.otf`, `LICENSE.txt` |

- 글꼴은 화면(`@font-face`)과 공유 카드·og 이미지(`next/og`)에만 씁니다. 글꼴 파일 자체는 수정하지 않았습니다.
- 그 밖의 이미지 소재(사진·일러스트)는 없습니다. 모든 그림은 CSS 와 `components/Icons.tsx` 의 SVG 선입니다.

---

## 3. 데이터 출처 — GenRank.com

### 3-1. 출처 표기와 지켜 온 경계

- 표기: GenRank.com 이용약관 3조·API 문서의 "Licence and attribution" 에 따라 **`출처: GenRank.com`**(영문 표기 `Source: GenRank.com`).
  화면 하단, 공유 카드 PNG, og 이미지, 모든 표와 문서에 넣습니다.
- 하지 않는 것: GenRank.com 지수 전체를 데이터베이스·사이트로 다시 배포하지 않습니다(원예 질문 13개·상위 브랜드·분류 상위 10개만
  화면에 보여 주고 나머지는 원문 링크). 데이터를 변형·재가중해 GenRank.com 의 결론인 것처럼 표시하지 않습니다. GenRank.com 이
  특정 브랜드를 보증한다고 암시하지 않습니다. "AI가 추천한 순위"를 품질·판매 순위처럼 말하지 않습니다.
- API 키는 계정 주인만 씁니다(`GENRANK_API_KEY`, 서버 환경변수). 저장소·화면·로그·스냅샷에 없습니다.
- 사이트 화면을 긁어 자동으로 저장하지 않았습니다. 아래 3-2 의 공개 페이지 확인은 사람이 읽어 옮기는 수준(2026-12-21, 질문·분류
  페이지 열람)이며, 앱은 **공식 API v2 응답 스냅샷**을 쓰도록 설계·구현되어 있습니다.

### 3-2. 지금 들어 있는 스냅샷의 출처 (`data/snapshots/2026-53/snapshot.json`, `source: api`)

**2027-01-01 `npm run refresh` 로 공식 API v2 응답에서 만든 스냅샷으로 다시 확인했습니다** (2026-53주 · 2026-12-27 에디션 · 방법론 v7.3 · 질문 13개 중 집계 12개·첫 측정 전 1개).
질문별 상위 브랜드·점수는 API 원시 카운트(`cells_4w`)를 모델 가중치로 정렬한 자체 계산값이고(스냅샷 `score_basis`), 분류 순위·인용 출처·
AI 서비스별 언급은 API 공식 값입니다. 질문별 직전 주 순위(`previous_rank`)는 `/questions/{slug}/history` 응답의 모델별 주간 점(모델 가중치×언급,
동점은 가중 평균 순위)을 `scripts/refresh.mjs` 가 합산한 값입니다. 2026-52 스냅샷(`data/snapshots/2026-52/snapshot.json`, 2026-12-25 생성)은 저장소에 남아 있습니다.
아래 표는 API 키 발급 전(2026-12-21)에 공개 페이지에서 옮겨 쓰던 미리보기 스냅샷의 기록입니다(값은
지어내지 않았고, API 동기화로 대체됨).

| 확인한 페이지 (2026-12-21 열람) | 옮긴 값 |
|---|---|
| `https://www.genrank.com/ko-kr/c/products-home-garden` | 분류명·질문 8개·브랜드 461개, 질문 8개 원문과 상위 3개, 상위 10개 브랜드·점수, 4주 순위표(2026-49~52), AI 서비스별 언급 수(15개 브랜드×6곳, 집계 기간 2026-49~52·답변 32개 기준), 자주 인용된 출처 10곳 |
| `https://www.genrank.com/ko-kr/c/animals-plants` | 분류명·질문 4개·브랜드 89개, 질문 4개 원문과 상위 3개, 상위 10개 브랜드·점수, 4주 순위표, AI 서비스별 언급 수(15개 브랜드×6곳·답변 16개 기준), 자주 인용된 출처 10곳 |
| `https://www.genrank.com/ko-kr/q/<질문 슬러그>` (12개 질문 페이지) | 질문 슬러그(= URL 경로), 질문 원문, 상위 10개 브랜드·점수·언급 답변 수, 2026-51주 순위(전주 대비) |
| `https://www.genrank.com/ko-kr/w/2026-51/c/products-home-garden` (2026-51 에디션) | 전주 방법론 버전(v7.1) 확인 |

확인 표시: 지금 스냅샷의 질문 13개는 모두 `slug_status: "api_verified"` — 공식 API `/questions/results` 응답과 대조했습니다.
(2026-53 API 분류에 새로 열린 활성 질문 `balcony-garden-vegetables` — "베란다 텃밭에서 키우기 좋은 채소 뭐 있어?" — 을 13번째로 실었습니다.
이 질문은 2027-01-01 기준 `weeks_measured: 0` · `week_start: null` · `top: []` 로 아직 측정 전이라 화면에는 &lsquo;첫 측정 전&rsquo;으로 표시하고,
장보기 목록에는 첫 측정(top.length > 0)이 들어올 때까지 띄우지 않습니다. 매핑은 베란다·화분·흙의 상추·방울토마토·허브 3조합에만 해 두었습니다.)

### 3-3. 공식 API v2 사용 명세 (키 발급 후)

- 기본 주소: `https://www.genrank.com/api/v2` · 문서: `https://www.genrank.com/api/v2/docs.md` (2.12.0) · 로컬 사본:
  `work/contest-remaining-1221/video-dev/src/genrank-api-docs.md`
- 공통: 모든 경로 GET, `Authorization: Bearer grk_…`, `language=ko` 필수. 한국어 주간 에디션은 일요일 00:00 KST 시작.
- 쓰는 경로: `/runs`, `/methodology`, `/models`, `/categories/{key}`, `/categories/{key}/questions`,
  `/questions/results`, `/questions/{slug}/history`, `/categories/{key}/rankings`, `/categories/{key}/citations`,
  `/categories/{key}/matrix` (전체 21개 경로 래퍼는 `lib/genrank.ts`).
- 한도: 대회 등록 키 30/분·1,000/일·10,000/월(일요일은 기본 한도) — 요청 간 2.2초 간격, 429/503 `Retry-After` 대기, 응답은
  스냅샷으로 저장하고 주 1회만 갱신합니다.
- 스냅샷 값의 의미: `score` 는 상한 없는 가중 합으로 **같은 질문·같은 주 안에서만** 비교합니다. 질문 하나의 점수는 브랜드마다
  답변 최대 24개에 기대므로 흐름 참고용이고, 판단은 분류 순위로 합니다(GenRank.com 공개 페이지 안내).
- `api` 스냅샷의 질문별 상위 브랜드는 `/questions/{slug}/results` 의 원시 카운트(`cells_4w`)로 계산한 자체 정렬이며 그 사실을
  스냅샷 `score_basis` 와 README 에 적습니다(API 에 질문별 종합 점수 필드가 없습니다).

### 3-4. 제3자 출처 표시 (AI 답변이 인용한 출처)

화면의 "AI는 이 추천을 할 때 어디를 인용했나" 표는 GenRank.com 이 그 주 답변에서 집계한 **도메인 이름과 답변 수**를 그대로
옮깁니다. 해당 사이트의 콘텐츠를 복제하지 않으며, GenRank.com 원문 페이지로 이어지는 링크를 함께 둡니다.
