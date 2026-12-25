import type { Question, Snapshot } from './types';

/**
 * 「심기 전에」의 원예 룰.
 * - 작물(무엇을) · 공간(어디서) · 이미 가진 도구(무엇이 있나) 세 입력으로, 이번 주 장보기에 남길
 *   GenRank.com 원예 질문을 고른다.
 * - 질문 슬러그는 공개 질문 페이지(/ko-kr/q/<slug>)에서 확인한 값이다(API 키 발급 후 재확인).
 * - "왜 필요한지" 문장은 우리가 쓴 설명이며, 각 항목의 근거는 그 질문의 GenRank.com 원문 페이지 링크다.
 */

export type CropId = 'lettuce' | 'tomato' | 'herb' | 'foliage' | 'grower';
export type SpaceId = 'balcony' | 'indoor' | 'yard';
export type ToolId = 'soil' | 'sprayer' | 'can' | 'hose' | 'shears' | 'fertilizer' | 'planter';

export interface Crop {
  id: CropId;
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

export const CROPS: Crop[] = [
  { id: 'lettuce', name: '상추', hint: '한 달이면 잎을 따 먹는 초보 텃밭의 기본' },
  { id: 'tomato', name: '방울토마토', hint: '햇빛이 오래 드는 자리에서 열매를 맺어요' },
  { id: 'herb', name: '허브', hint: '로즈마리·바질처럼 향으로 쓰는 작물' },
  { id: 'foliage', name: '관엽식물', hint: '스투키·몬스테라 같은 잎보기 식물' },
  { id: 'grower', name: '식물재배기', hint: '흙 없이 물과 빛으로 키우는 기계' },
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
}

/** 12개 원예 질문 전부를 장보기 항목으로 매핑한다. */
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
    why: '잎색이 연해지거나 꽃·열매를 달기 시작할 때 물에 섞어 보충해요.',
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
    title: '텃밭·마당 원예 용품',
    why: '마당·텃밭에서는 도구와 용품을 한 브랜드로 맞추면 사고 쓰기 편해요.',
    questionSlug: 'home-garden-supply-brands',
  },
  budget: {
    id: 'budget',
    stage: '가성비',
    title: '가성비 원예 도구',
    why: '예산이 빠듯하면 다이소처럼 가까운 곳에서 바로 채울 수 있는 도구부터 봅니다.',
    questionSlug: 'budget-friendly-gardening-tools-ko',
  },
  easyPlant: {
    id: 'easyPlant',
    stage: '식물 고르기',
    title: '키우기 쉬운 실내 식물',
    why: '처음이면 물 주기를 자주 잊어도 버티는 종부터 시작하는 편이 안전해요.',
    questionSlug: 'houseplants-easiest-care-ko',
  },
  airPlant: {
    id: 'airPlant',
    stage: '식물 고르기',
    title: '공기질에 좋은 식물',
    why: '방 안 공기를 생각한다면, AI 답에서 자주 불리는 잎 큰 식물을 함께 봅니다.',
    questionSlug: 'plants-indoor-air-quality-ko',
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
    title: '개업·집들이 선물용 식물',
    why: '남에게 들이는 식물이면 이름이 좋고 관리가 쉬운지 먼저 봅니다.',
    questionSlug: 'plants-best-general-2',
  },
};

/** 작물 · 공간 → 필수/선택 항목 id (기획안 3-4 매핑 표를 코드로 옮긴 것) */
export function planItemIds(crop: CropId, space: SpaceId): { required: string[]; optional: string[] } {
  const indoorLike = space === 'indoor' || space === 'balcony';
  switch (crop) {
    case 'lettuce':
      if (space === 'yard') {
        return { required: ['soil', 'hose', 'shears'], optional: ['supply', 'budget'] };
      }
      return {
        required: ['soil', 'sprayer', 'shears'],
        optional: space === 'indoor' ? ['budget', 'easyPlant'] : ['budget'],
      };
    case 'tomato':
      if (space === 'yard') {
        return {
          required: ['soil', 'hose', 'shears', 'fertilizer', 'supply'],
          optional: ['budget'],
        };
      }
      return {
        required: ['soil', 'sprayer', 'shears', 'fertilizer'],
        optional: ['supply', 'budget'],
      };
    case 'herb':
      if (space === 'yard') {
        return { required: ['soil', 'hose', 'shears'], optional: ['fertilizer', 'supply', 'budget'] };
      }
      return { required: ['soil', 'sprayer', 'shears'], optional: ['fertilizer', 'budget'] };
    case 'foliage':
      if (space === 'yard') {
        return {
          required: ['soil', 'hose', 'shears'],
          optional: ['easyPlant', 'fertilizer', 'giftPlant', 'budget'],
        };
      }
      if (space === 'indoor') {
        return {
          required: ['easyPlant', 'soil', 'sprayer'],
          optional: ['fertilizer', 'airPlant', 'bigPlant', 'giftPlant', 'budget'],
        };
      }
      return {
        required: ['easyPlant', 'soil', 'sprayer'],
        optional: ['fertilizer', 'giftPlant', 'budget'],
      };
    case 'grower':
      if (space === 'yard') {
        return { required: ['planter'], optional: ['supply', 'fertilizer', 'budget'] };
      }
      return { required: ['planter'], optional: ['fertilizer', 'easyPlant', 'budget'] };
    default:
      // 알 수 없는 입력: 상추·베란다와 같은 기본값
      return { required: ['soil', 'sprayer', 'shears'], optional: ['budget'] };
  }
}

const STAGE_ORDER = [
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

function toKitItem(id: string, required: boolean, snapshot: Snapshot): KitItem {
  const tpl = ITEM_TEMPLATES[id];
  const question = snapshot.questions[tpl.questionSlug] ?? null;
  const fallback = fallbackQuestionFor(tpl, snapshot);
  return {
    itemId: tpl.id,
    stage: tpl.stage,
    title: tpl.title,
    why: tpl.why,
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
  input: { crop: CropId; space: SpaceId; have?: ToolId[]; budget?: boolean },
): Kit {
  const crop = parseCrop(input.crop) ?? CROPS[0];
  const space = parseSpace(input.space) ?? SPACES[0];
  const have = input.have ?? [];
  const budget = Boolean(input.budget);

  const plan = planItemIds(crop.id, space.id);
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

  for (const id of orderedRequired) {
    const item = toKitItem(id, true, snapshot);
    if (item.tool && have.includes(item.tool)) {
      alreadyHave.push(item);
    } else {
      items.push(item);
    }
  }
  for (const id of orderedOptional) {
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
  if (crop.id === 'grower' && space.id === 'yard') {
    notes.push('식물재배기는 실내·베란다용 도구예요. 마당에서는 텃밭 용품과 함께 보여 드려요.');
  }
  if (crop.id === 'tomato' && space.id !== 'yard') {
    notes.push('방울토마토는 햇빛이 하루 6시간 이상 드는 창가여야 열매가 달려요.');
  }
  if (have.includes('can') && !have.includes('sprayer') && items.some((i) => i.tool === 'sprayer')) {
    notes.push('물조리개가 있으면 분무기를 대신 쓸 수 있어요. 잎에 고르게 뿌리려면 압축 분무기가 편합니다.');
  }

  return { crop, space, have, budget, items, alreadyHave, extras, categoryKeys, notes };
}

/** 질문 슬러그 → 이 질문을 쓰는 장보기 항목(역매핑) */
export function itemTemplatesForQuestion(slug: string): ItemTemplate[] {
  return Object.values(ITEM_TEMPLATES).filter((t) => t.questionSlug === slug);
}

export function allKitPaths(): { crop: CropId; space: SpaceId }[] {
  const out: { crop: CropId; space: SpaceId }[] = [];
  for (const c of CROPS) for (const s of SPACES) out.push({ crop: c.id, space: s.id });
  return out;
}
