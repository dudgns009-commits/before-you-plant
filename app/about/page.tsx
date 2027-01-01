import type { Metadata } from 'next';
import Link from 'next/link';
import { getSnapshot, getDataStatus, listQuestions } from '@/lib/data';
import { ITEM_TEMPLATES } from '@/lib/kit';
import { editionDateKo, hasRanks, panelLabel, weekStartKo } from '@/lib/format';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: '이 앱과 데이터',
  description:
    '심기 전에가 GenRank.com의 어떤 데이터를 어떻게 읽고 무엇을 하지 않는지, 측정 주·패널·한계·출처 표기를 정리합니다. 데이터 출처: GenRank.com.',
  path: '/about',
  ogTitle: '이 앱과 데이터',
  ogSub: `GenRank.com 원예 질문 ${listQuestions().length}개 · 측정 주 · 한계`,
});

export default function AboutPage() {
  const snapshot = getSnapshot();
  const status = getDataStatus();
  const questions = listQuestions();
  const measuredCount = questions.filter(hasRanks).length;
  const mappedSlugs = Array.from(new Set(Object.values(ITEM_TEMPLATES).map((t) => t.questionSlug)));
  const mappedMeasured = mappedSlugs.filter((s) => snapshot.questions[s] && hasRanks(snapshot.questions[s])).length;
  const pendingMappedQuestions = mappedSlugs
    .map((s) => snapshot.questions[s])
    .filter((q) => q && !hasRanks(q));

  return (
    <article className="prose">
      <p className="eyebrow" style={{ marginTop: 28 }}>
        이 앱과 데이터
      </p>
      <h1 style={{ marginTop: 6 }}>심기 전에가 데이터를 읽는 법</h1>
      <p className="lede" style={{ marginTop: 14 }}>
        &lsquo;심기 전에&rsquo;는 GenRank.com이 매주 AI 서비스 {snapshot.panel.length}곳에 물어본 원예 질문 {questions.length}개의 답을,
        작물·재배 방식·공간·이미 가진 도구에 맞춰 &lsquo;이번 주 첫 장보기&rsquo;로 줄 세워 보여 주는 웹앱입니다.
      </p>

      <h2>데이터 출처</h2>
      <p>
        모든 순위·점수·인용 출처·AI 서비스별 언급 수는 <a href="https://www.genrank.com/ko-kr">GenRank.com</a>의 공개 지수와 API v2
        문서(<a href="https://www.genrank.com/api/v2/docs.md">/api/v2/docs.md</a>)를 따릅니다. 출처 표기는 서비스 약관 3조에 따라{' '}
        <strong>&ldquo;출처: GenRank.com&rdquo;</strong>으로 표기하며, 화면 아래쪽과 공유 카드, 모든 표에 같은 표기를 넣습니다.
      </p>
      <ul>
        <li>지금 기준 측정: {weekStartKo(snapshot)} 시작 주 · {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 에디션 · 방법론 v{snapshot.methodology_version}</li>
        <li>측정 패널: {snapshot.panel.map((p) => `${panelLabel(p)} ${Math.round(p.weight * 100)}%`).join(' · ')}</li>
        <li>
          전주 비교: {snapshot.previous_edition.week_label}
          {snapshot.previous_edition.methodology_version && snapshot.previous_edition.methodology_version !== 'unknown'
            ? ` (방법론 v${snapshot.previous_edition.methodology_version}) — 메이저 버전이 같아 비교 가능.`
            : ' — 전주 방법론 버전은 이력에 없어, 분류 순위와 질문 상위 브랜드의 전주 대비 변화를 참고합니다.'}{' '}
          {snapshot.previous_edition.note}
        </li>
        <li>데이터 상태: {status.mode === 'preview' ? '공개 페이지에서 확인한 미리보기 스냅샷 (API 키 발급 후 공식 API 응답으로 갱신)' : '공식 GenRank.com API v2 응답 스냅샷'}</li>
        <li>
          질문 현황: 추적 중 {questions.length}개 · 이번 주 집계 완료 {measuredCount}개 · 키트 매핑 {mappedMeasured}개
          {pendingMappedQuestions.length > 0 ? `(+측정 대기 ${pendingMappedQuestions.length}개)` : ''}
        </li>
      </ul>

      <h2>어떤 질문을 읽나</h2>
      <p>
        GenRank.com의 두 원예 분류({Object.values(snapshot.categories).map((c) => `'${c.name}'`).join(', ')})의 활성 질문{' '}
        {questions.length}개를 추적합니다. 그중 {measuredCount}개가 이번 주 집계를 마쳤고, 키트에는 그중 {mappedMeasured}개 질문을 장보기 항목으로
        매핑했습니다(공기질 질문은 공기정화 효과가 실내에서는 크지 않아 장보기 목록에는 넣지 않습니다).
        {pendingMappedQuestions.length > 0 && (
          <>
            {' '}
            {snapshot.week_label}에 새로 열린 &lsquo;{pendingMappedQuestions[0].text}&rsquo; 질문은 장보기 항목으로 매핑만 해 두고, 아직 첫
            측정 전이라 측정이 들어와 순위가 생길 때까지 목록에는 띄우지 않습니다.
          </>
        )}{' '}
        작물, 재배 방식(화분·흙 / 식물재배기), 공간을 고르면 그 조합에 필요한 항목만 남고, 이미 가진 도구는 &lsquo;이미 있어요&rsquo;로
        접힙니다.
      </p>
      <div className="callout">
        질문 하나의 점수는 브랜드마다 답변 최대 24개에 기대는 수치라 흐름을 볼 때만 쓰고, 판단은 분류 순위로 하라고 GenRank.com이
        안내합니다. 이 앱도 질문 블록에는 &lsquo;점수는 같은 질문·같은 주 안에서만 비교한다&rsquo;고 적고, 분류 순위를 함께 보여 줍니다.
      </div>

      <h2>하지 않는 것</h2>
      <ul>
        <li>AI가 추천한 순위를 품질 순위·판매 순위처럼 말하지 않습니다. &lsquo;AI {snapshot.panel.length}곳의 답에서 언급된 순서&rsquo;로만 적습니다.</li>
        <li>브랜드를 근거 없이 깎아내리거나, 협찬·광고 문구를 넣지 않습니다.</li>
        <li>GenRank.com 지수 전체를 다시 배포하지 않습니다. 원예 질문 {questions.length}개와 그 상위 브랜드만 보여 주고, 더 많은 내용은 원문 링크로 안내합니다.</li>
        <li>API 키를 화면·저장소·브라우저에 넣지 않습니다. 모든 호출은 서버에서만 합니다.</li>
        <li>방문 기록·계정·결제 정보를 받지 않습니다. 장보기 체크는 이 기기의 저장소에만 남습니다.</li>
      </ul>

      <h2>한계</h2>
      <ul>
        <li>주간 지수는 일요일 00:00(KST)에 시작하는 주마다 한 번 새로 확정됩니다. 주중에 보이는 값은 가장 최근 완료된 주의 값입니다.</li>
        <li>질문별 상위 브랜드와 점수는 API 원시 카운트(cells_4w)로 이 앱이 직접 정렬한 값이라, GenRank.com 공개 질문 페이지의 표시와 다를 수 있습니다. 분류 순위(상위 10개)는 API 공식 값을 그대로 씁니다.</li>
        <li>질문 상위 10개 중 지난주 순위 이력이 없는 브랜드는 전주 대비 변화를 표시하지 않습니다. API 키 없이 쓰는 미리보기 스냅샷은 질문별 상위 3개만 담습니다.</li>
        <li>원예 룰(작물·재배 방식·공간별 필요 단계와 안내 문구)은 &lsquo;심기 전에&rsquo;가 쓴 편집 기준입니다. GenRank.com의 공식 안내가 아닙니다.</li>
      </ul>

      <h2>만든 방법과 출처 표기</h2>
      <p>
        코드 초안과 문구는 AI 코딩 도구의 도움을 받아 작성했고, 저장소의 <code>SOURCES_AND_AI.md</code>에 쓴 도구와 범위, 오픈소스
        라이브러리(Next.js, React, TypeScript, Pretendard 글꼴) 출처를 적었습니다.
      </p>
      <p>
        <Link href="/">내 장보기 만들기</Link> · <Link href="/c/products-home-garden">정원 및 원예용품</Link> ·{' '}
        <Link href="/c/animals-plants">식물 및 가드닝</Link>
      </p>
    </article>
  );
}
