import type { Question, Snapshot } from './types';
import { hasRanks } from './format';

/**
 * 「심기 전에」의 원예 룰.
 * - 작물(무엇을) · 재배 방식(어떻게) · 공간(어디서) · 이미 가진 도구(무엇이 있나) 네 입력으로,
 *   이번 주 장보기에 남길 GenRank.com 원예 질문을 고른다.
 * - 질문 슬러그는 API 응답으로 대조를 마친 값이다(api 스냅샷).
 * - "왜 필요한지" 문장은 우리가 쓴 설명이며, 각 항목의 근거는 그 항목에 붙은 GenRank.com 질문 원문 링크다.
 */

export type CropId = 'lettuce' | 'tomato' | 'herb' | 'foliage';
/** 재배 방식: 화분·흙(soil) / 식물재배기(grower) */
export type MethodId = 'soil' | 'grower';
export type SpaceId = 'balcony' | 'indoor' | 'yard';
export type ToolId = 'soil' | 'sprayer' | 'can' | 'hose' | 'shears' | 'fertilizer' | 'planter';

export interface Crop {
  id: CropId;
  name: string;
  hint: string;
}

export interface Method {
  id: MethodId;
  name: string;
  hint: string;
}

export interface Space {
  id: SpaceId;
  name: string;
  hint: string;
  short: string;
}

export interface Tool {
  id: ToolId;
  name: string;
}

/** 무엇을 기를까요? — 키우는 대상(작물)만 둔다. 기계·방식은 재배 방식(METHODS)으로 분리했다. */
export const CROPS: Crop[] = [
  { id: 'lettuce', name: '상추', hint: '한 달이면 잎을 따 먹는 초보 텃밭의 기본' },
  { id: 'tomato', name: '방울토마토', hint: '햇빛이 오래 드는 자리에서 열매를 맺어요' },
  { id: 'herb', name: '허브', hint: '로즈마리·바질처럼 향으로 쓰는 작물' },
  { id: 'foliage', name: '관엽식물', hint: '스투키·몬스테라 같은 잎보기 식물' },
];

/** 어떻게 키울까요? — 키우는 방식(흙 vs 기계). 작물과 섞지 않는다. */
export const METHODS: Method[] = [
  { id: 'soil', name: '화분·흙', hint: '화분에 분갈이 흙을 채워 키워요' },
  { id: 'grower', name: '식물재배기', hint: '흙 없이 물과 빛으로 키우는 식물재배기에 올려요' },
];

export const SPACES: Space[] = [
  { id: 'balcony', name: '베란다 창가', hint: '창문을 통해 빛이 드는 곳', short: '베란다' },
  { id: 'indoor', name: '실내 책상·주방', hint: '간접광이 드는 방 안', short: '실내' },
  { id: 'yard', name: '마당·텃밭', hint: '물길이 닿는 야외', short: '마당' },
];

export const TOOLS: Tool[] = [
  { id: 'soil', name: '분갈이 흙' },
  { id: 'sprayer', name: '분무기' },
  { id: 'can', name: '물조리개' },
  { id: 'hose', name: '호스릴' },
  { id: 'shears', name: '전정가위' },
  { id: 'fertilizer', name: '비료' },
  { id: 'planter', name: '재배기' },
];

/** 식물재배기는 바람과 비를 피하는 실내·베란다에 두는 기계라 마당·텃밭과는 맞지 않는다. */
export function isSpaceAllowed(method: MethodId | null | undefined, space: SpaceId): boolean {
  if (method === 'grower') return space !== 'yard';
  return true;
}

/** '이미 가진 도구' 질문에 보여 줄 도구 — 고른 재배 방식·공간에서 실제로 쓰는 것만. */
export function toolsFor(method: MethodId, space: SpaceId | null): Tool[] {
  if (method === 'grower') {
    return TOOLS.filter((t) => t.id === 'planter' || t.id === 'fertilizer' || t.id === 'shears');
  }
  const yard = space === 'yard';
  return TOOLS.filter((t) => {
    if (t.id === 'planter') return false;
    // 화분·흙: 마당·텃밭은 호스릴만, 베란다·실내는 분갈이 흙·분무기·물조리개를 쓴다.
    if (t.id === 'hose') return yard;
    if (t.id === 'can') return !yard;
    if (t.id === 'soil' || t.id === 'sprayer') return !yard;
    return true;
  });
}

export interface ItemTemplate {
  id: string;
  /** 영수증 단계 이름 */
  stage: string;
  title: string;
  /** 왜 이 항목이 필요한지 한 줄 */
  why: string;
  questionSlug: string;
  /** 이 도구를 이미 가지고 있으면 장보기 목록에서 '이미 있어요'로 접는다 */
  tool?: ToolId;
  /**
   * 질문이 아직 첫 측정 전(top 이 빈 상태)이면 장보기 목록에 띄우지 않는다.
   * 매핑은 그대로 두어, GenRank.com 측정이 들어와 top 이 채워지면 별도 수정 없이 그 주부터 목록에 붙는다.
   */
  pendingUntilMeasured?: boolean;
}

/**
 * 13개 원예 질문 가운데 12개를 장보기 항목으로 매핑한다.
 * - 공기질 질문은 참고 목록에만 두고 장보기에는 넣지 않는다.
 * - 새 질문 `balcony-garden-vegetables`는 베란다 화분·흙의 식용 작물(상추·방울토마토·허브)에만 붙인다.
 *   아직 첫 측정 전(top 이 빔)이면 `pendingUntilMeasured`로 장보기 목록에서 숨기고, 측정이 들어오면 그대로 순위와 함께 붙는다.
 */
export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  soil: {
    id: 'soil',
    stage: '흙',
    title: '분갈이 흙',
    why: '씨앗·모종을 심기 전에 뿌리가 숨 쉴 흙이 먼저예요. 물이 잘 빠지면서 마르지 않는 분갈이용 흙을 고릅니다.',
    questionSlug: 'home-garden-best-fertilizer-soil',
    tool: 'soil',
  },
  sprayer: {
    id: 'sprayer',
    stage: '물주기',
    title: '압축 분무기',
    why: '잎에 물을 고르게 얹어 주고, 건조한 실내에서는 잎 주변 습도를 맞춰 줍니다.',
    questionSlug: 'home-garden-best-watering-equipment',
    tool: 'sprayer',
  },
  hose: {
    id: 'hose',
    stage: '물주기',
    title: '정원용 호스릴',
    why: '마당·텃밭은 물길이 길어서, 한 번에 감아 두고 쓸 수 있는 호스릴이 편해요.',
    questionSlug: 'home-garden-best-watering-equipment-2',
    tool: 'hose',
  },
  shears: {
    id: 'shears',
    stage: '가지치기·수확',
    title: '전정가위',
    why: '순지르기와 수확, 마른 잎 정리에 두루 쓰는 기본 도구예요.',
    questionSlug: 'home-garden-best-pruning-tools',
    tool: 'shears',
  },
  fertilizer: {
    id: 'fertilizer',
    stage: '영양제',
    title: '액체 비료',
    why: '잎색이 연해지거나 새잎이 나올 때 물에 섞어 보충해요. 실내 관엽식물용 기준 추천이라, 열매를 맺는 방울토마토에는 인·칼륨이 많은 비료를 따로 고르세요.',
    questionSlug: 'home-garden-best-fertilizer-soil-2',
    tool: 'fertilizer',
  },
  planter: {
    id: 'planter',
    stage: '재배기',
    title: '식물재배기',
    why: '흙 없이 물과 빛으로 키우는 기계예요. 집에서 쓰기 좋은 기종을 AI 6곳의 답으로 봅니다.',
    questionSlug: 'home-garden-best-indoor-gardening',
    tool: 'planter',
  },
  supply: {
    id: 'supply',
    stage: '텃밭 용품',
    title: '텃밭 가꾸기 원예 용품',
    why: '마당 텃밭이든 베란다 텃밭이든, 도구와 용품을 한 브랜드로 맞추면 사고 쓰기 편해요.',
    questionSlug: 'home-garden-supply-brands',
  },
  budget: {
    id: 'budget',
    stage: '가성비',
    title: '가성비 원예 도구',
    why: '예산이 빠듯할 때 가격 부담이 적은 도구부터 고릅니다.',
    questionSlug: 'budget-friendly-gardening-tools-ko',
  },
  easyPlant: {
    id: 'easyPlant',
    stage: '식물 고르기',
    title: '키우기 쉬운 실내 식물',
    why: '처음이면 물 주기를 자주 잊어도 버티는 종부터 시작하는 편이 안전해요.',
    questionSlug: 'houseplants-easiest-care-ko',
  },
  bigPlant: {
    id: 'bigPlant',
    stage: '식물 고르기',
    title: '거실에 둘 큰 식물',
    why: '거실 빈 벽을 채우려면 키가 크게 자라는 종이 필요해요.',
    questionSlug: 'plants-best-general-3',
  },
  giftPlant: {
    id: 'giftPlant',
    stage: '선물',
    title: '개업 선물용 식물',
    why: '남에게 들이는 식물이면 뜻이 좋은 이름과 관리 난이도를 먼저 봅니다.',
    questionSlug: 'plants-best-general-2',
  },
  balconyVeg: {
    id: 'balconyVeg',
    stage: '씨앗·모종',
    title: '베란다 텃밭 채소',
    why: '베란다에서 잘 자라는 채소부터 고르면 화분 크기와 햇빛 자리, 물 주기 계획을 세우기 쉬워요.',
    questionSlug: 'balcony-garden-vegetables',
    pendingUntilMeasured: true,
  },
};

/** 작물 · 재배 방식 · 공간 → 필수/선택 항목 id (기획안 3-4 매핑 표를 코드로 옮긴 것) */
export function planItemIds(
  crop: CropId,
  method: MethodId,
  space: SpaceId,
): { required: string[]; optional: string[] } {
  if (method === 'grower') {
    // 식물재배기: 흙·호스릴·분무기 대신 재배기와 양액(액체 비료)이 중심
    switch (crop) {
      case 'lettuce':
        return { required: ['planter'], optional: ['shears', 'fertilizer', 'budget'] };
      case 'tomato':
        return { required: ['planter'], optional: ['shears', 'fertilizer', 'budget'] };
      case 'herb':
        return { required: ['planter'], optional: ['fertilizer', 'shears', 'budget'] };
      case 'foliage':
        return { required: ['easyPlant', 'planter'], optional: ['fertilizer', 'budget'] };
      default:
        return { required: ['planter'], optional: ['fertilizer', 'budget'] };
    }
  }

  if (space === 'yard') {
    // 마당·텃밭은 화분용 분갈이 흙이 아니라 밭흙·퇴비·상토로 준비한다. 분갈이 흙 질문은 화분·베란다·실내에만 붙인다.
    switch (crop) {
      case 'lettuce':
        return { required: ['hose', 'shears'], optional: ['supply', 'budget'] };
      case 'tomato':
        return { required: ['hose', 'shears', 'fertilizer'], optional: ['supply', 'budget'] };
      case 'herb':
        return { required: ['hose', 'shears'], optional: ['fertilizer', 'supply', 'budget'] };
      case 'foliage':
        return { required: ['hose', 'shears'], optional: ['easyPlant', 'fertilizer', 'giftPlant', 'budget'] };
      default:
        return { required: ['hose', 'shears'], optional: ['supply', 'budget'] };
    }
  }

  // 베란다·실내 화분 키우기
  // 베란다 화분·흙의 식용 작물에만 '베란다 텃밭 채소'를 선택으로 붙인다(관엽식물·실내·마당·재배기는 제외).
  const balconyEdible = space === 'balcony' ? ['balconyVeg'] : [];
  switch (crop) {
    case 'lettuce':
      // 기본 물 주기는 물조리개. 압축 분무기는 잎에 뿌리는 선택 도구라 필수에서 내렸다.
      return { required: ['soil', 'shears'], optional: [...balconyEdible, 'sprayer', 'budget'] };
    case 'tomato':
      return {
        required: ['soil', 'shears', 'fertilizer'],
        optional: [...balconyEdible, 'sprayer', 'supply', 'budget'],
      };
    case 'herb':
      return { required: ['soil', 'shears'], optional: [...balconyEdible, 'sprayer', 'fertilizer', 'budget'] };
    case 'foliage':
      if (space === 'indoor') {
        return {
          required: ['easyPlant', 'soil', 'sprayer'],
          optional: ['fertilizer', 'bigPlant', 'giftPlant', 'budget'],
        };
      }
      return {
        required: ['easyPlant', 'soil', 'sprayer'],
        optional: ['fertilizer', 'giftPlant', 'budget'],
      };
    default:
      // 알 수 없는 입력: 상추·베란다와 같은 기본값
      return { required: ['soil', 'shears'], optional: ['sprayer', 'budget'] };
  }
}

const STAGE_ORDER = [
  '씨앗·모종',
  '식물 고르기',
  '재배기',
  '흙',
  '물주기',
  '가지치기·수확',
  '영양제',
  '텃밭 용품',
  '가성비',
  '선물',
];

export interface KitItem {
  itemId: string;
  stage: string;
  title: string;
  why: string;
  required: boolean;
  tool?: ToolId;
  /** 스냅샷에 질문이 없으면 null (화면에서 '이 질문은 이번 주 공개되지 않았어요' 표시) */
  question: Question | null;
  questionSlug: string;
  fallbackQuestionSlug: string | null;
}

export interface Kit {
  crop: Crop;
  method: Method;
  space: Space;
  have: ToolId[];
  budget: boolean;
  items: KitItem[];
  /** 이미 가지고 있어 장보기에서 뺀 항목 */
  alreadyHave: KitItem[];
  /** 6개를 넘어 '다음에 볼 질문'으로 접은 항목 */
  extras: KitItem[];
  /** 이 장보기에서 읽은 GenRank.com 카테고리 key (순서 유지) */
  categoryKeys: string[];
  notes: string[];
}

const MAX_ITEMS = 6;

export function parseCrop(value: string | undefined | null): Crop | null {
  return CROPS.find((c) => c.id === value) ?? null;
}

export function parseMethod(value: string | undefined | null): Method | null {
  return METHODS.find((m) => m.id === value) ?? null;
}

export function parseSpace(value: string | undefined | null): Space | null {
  return SPACES.find((s) => s.id === value) ?? null;
}

export function parseHave(value: string | string[] | undefined | null): ToolId[] {
  const raw = Array.isArray(value) ? value.join(',') : (value ?? '');
  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const valid = TOOLS.map((t) => t.id) as string[];
  return Array.from(new Set(ids.filter((id) => valid.includes(id)))) as ToolId[];
}

export function serializeHave(have: ToolId[]): string {
  return TOOLS.map((t) => t.id)
    .filter((id) => have.includes(id))
    .join(',');
}

/** 압축 분무기가 '선택'일 때의 설명 — 기본 물 주기 도구(물조리개)를 먼저 알려 준다. */
const SPRAYER_OPTIONAL_WHY =
  '기본 물 주기는 물조리개로 해요. 압축 분무기는 잎에 물을 고르게 뿌려 먼지를 털고, 건조한 실내에서는 잎 주변 습도를 맞출 때 씁니다.';

function toKitItem(id: string, required: boolean, snapshot: Snapshot): KitItem {
  const tpl = ITEM_TEMPLATES[id];
  const question = snapshot.questions[tpl.questionSlug] ?? null;
  const fallback = fallbackQuestionFor(tpl, snapshot);
  return {
    itemId: tpl.id,
    stage: tpl.stage,
    title: tpl.title,
    why: tpl.id === 'sprayer' && !required ? SPRAYER_OPTIONAL_WHY : tpl.why,
    required,
    tool: tpl.tool,
    question,
    questionSlug: tpl.questionSlug,
    fallbackQuestionSlug: question ? null : fallback,
  };
}

/** 질문이 스냅샷에 없을 때(비활성·미게시) 같은 카테고리의 다른 공개 질문을 대신 보여 준다. */
function fallbackQuestionFor(tpl: ItemTemplate, snapshot: Snapshot): string | null {
  const categories = Object.values(snapshot.categories);
  const preferred = tpl.questionSlug.includes('plants-') || tpl.questionSlug.includes('houseplants-')
    ? 'animals-plants'
    : 'products-home-garden';
  const cat = categories.find((c) => c.key === preferred) ?? categories[0];
  const alt = Object.values(snapshot.questions).find((q) => q.category_key === cat?.key);
  return alt?.slug ?? null;
}

export function buildKit(
  snapshot: Snapshot,
  input: { crop: CropId; method: MethodId; space: SpaceId; have?: ToolId[]; budget?: boolean },
): Kit {
  const crop = parseCrop(input.crop) ?? CROPS[0];
  const method = parseMethod(input.method) ?? METHODS[0];
  const space = parseSpace(input.space) ?? SPACES[0];
  const have = input.have ?? [];
  const budget = Boolean(input.budget);

  const plan = planItemIds(crop.id, method.id, space.id);
  let required = [...plan.required];
  let optional = [...plan.optional];

  if (budget) {
    // 가성비 모드: '가성비 좋은 원예 도구는?' 항목을 맨 위 필수로 올린다.
    optional = optional.filter((id) => id !== 'budget');
    required = ['budget', ...required.filter((id) => id !== 'budget')];
  } else if (required.includes('budget')) {
    required = required.filter((id) => id !== 'budget');
    optional = ['budget', ...optional];
  }

  const sortRequired = (ids: string[]) =>
    [...ids].sort((a, b) => {
      if (ids[0] === 'budget' && (a === 'budget' || b === 'budget')) return a === 'budget' ? -1 : 1;
      return STAGE_ORDER.indexOf(ITEM_TEMPLATES[a].stage) - STAGE_ORDER.indexOf(ITEM_TEMPLATES[b].stage);
    });
  // 가성비 모드는 맨 위 고정, 나머지는 단계 순
  const orderedRequired = required[0] === 'budget'
    ? ['budget', ...sortRequired(required.filter((id) => id !== 'budget'))]
    : sortRequired(required);
  const orderedOptional = [...optional].sort(
    (a, b) => STAGE_ORDER.indexOf(ITEM_TEMPLATES[a].stage) - STAGE_ORDER.indexOf(ITEM_TEMPLATES[b].stage),
  );

  const items: KitItem[] = [];
  const alreadyHave: KitItem[] = [];
  const candidates: KitItem[] = [];
  const extras: KitItem[] = [];

  // 아직 첫 측정 전인 질문에 기댄 항목(예: 새로 열린 베란다 텃밭 채소)은 그 주 목록에서 숨긴다.
  const awaitingFirstMeasure = (id: string) => {
    const tpl = ITEM_TEMPLATES[id];
    if (!tpl.pendingUntilMeasured) return false;
    const q = snapshot.questions[tpl.questionSlug];
    return !q || !hasRanks(q);
  };

  for (const id of orderedRequired) {
    if (awaitingFirstMeasure(id)) continue;
    const item = toKitItem(id, true, snapshot);
    if (item.tool && have.includes(item.tool)) {
      alreadyHave.push(item);
    } else {
      items.push(item);
    }
  }
  for (const id of orderedOptional) {
    if (awaitingFirstMeasure(id)) continue;
    const item = toKitItem(id, false, snapshot);
    if (item.tool && have.includes(item.tool)) {
      alreadyHave.push(item);
    } else {
      candidates.push(item);
    }
  }
  for (const item of candidates) {
    if (items.length < MAX_ITEMS) items.push(item);
    else extras.push(item);
  }

  const categoryKeys: string[] = [];
  for (const item of items) {
    const key = item.question?.category_key;
    if (key && !categoryKeys.includes(key)) categoryKeys.push(key);
  }

  const notes: string[] = [];
  if (method.id === 'soil' && space.id === 'yard') {
    notes.push('마당·텃밭 흙은 화분용 분갈이 흙 대신 밭흙에 퇴비·상토를 섞어 준비해요. 텃밭 흙을 다루는 GenRank 질문이 없어 흙 항목은 넣지 않았어요.');
  }
  if (method.id === 'grower' && crop.id === 'tomato') {
    notes.push('방울토마토는 키가 1m 넘게 자라고 햇빛을 하루 6시간 이상 받아야 열매가 달려요. 가정용 식물재배기보다 화분·흙(베란다·마당)이 맞고, 꽃이 피면 가볍게 흔들어 수분을 도와주세요.');
  }
  if (method.id === 'grower' && crop.id === 'foliage') {
    notes.push('관엽식물은 종마다 달라요. 스킨답서스·스투키처럼 물에 강한 종은 식물재배기에 맞고, 몬스테라처럼 잎이 큰 종은 화분·흙이 맞아요.');
  }
  if (method.id === 'grower' && crop.id === 'herb') {
    notes.push('바질·민트처럼 물을 좋아하는 허브는 식물재배기에 잘 맞고, 로즈마리처럼 마른 흙을 좋아하는 종은 화분·흙에서 키우세요.');
  }
  if (method.id === 'soil' && crop.id === 'tomato' && space.id !== 'yard') {
    notes.push('방울토마토는 햇빛이 하루 6시간 이상 드는 창가여야 열매가 달려요. 꽃이 피면 가볍게 흔들어 수분을 도와주세요.');
  }
  if (method.id === 'soil' && space.id === 'indoor' && (crop.id === 'lettuce' || crop.id === 'herb')) {
    notes.push(`${crop.name}는 햇빛을 좋아해요. 간접광만 드는 실내 책상이라면 창가로 옮기거나 식물등을 챙기세요.`);
  }
  if (have.includes('can') && !have.includes('sprayer') && items.some((i) => i.tool === 'sprayer')) {
    notes.push('물조리개가 있으면 기본 물 주기는 준비된 거예요.');
  }

  return { crop, method, space, have, budget, items, alreadyHave, extras, categoryKeys, notes };
}

/** 질문 슬러그 → 이 질문을 쓰는 장보기 항목(역매핑) */
export function itemTemplatesForQuestion(slug: string): ItemTemplate[] {
  return Object.values(ITEM_TEMPLATES).filter((t) => t.questionSlug === slug);
}

/** 정적 생성에 쓰는 전체 작물 × 재배 방식 × 공간 조합 (24개 — 표에 없는 마당+재배기 URL 도 안내와 함께 연다) */
export function allKitPaths(): { crop: CropId; method: MethodId; space: SpaceId }[] {
  const out: { crop: CropId; method: MethodId; space: SpaceId }[] = [];
  for (const c of CROPS) for (const m of METHODS) for (const s of SPACES) out.push({ crop: c.id, method: m.id, space: s.id });
  return out;
}

/** 검색에 노출할 조합 (20개 — 마당+식물재배기 조합은 화면에서 고를 수 없어 뺀다) */
export function indexableKitPaths(): { crop: CropId; method: MethodId; space: SpaceId }[] {
  return allKitPaths().filter((p) => isSpaceAllowed(p.method, p.space));
}

/** 이 항목이 장보기 목록(필수 아니면 선택)에 들어가는 작물·재배 방식·공간 조합 수 */
export function countCombosForItem(itemId: string): number {
  return allKitPaths().filter((p) => {
    const plan = planItemIds(p.crop, p.method, p.space);
    return plan.required.includes(itemId) || plan.optional.includes(itemId);
  }).length;
}
