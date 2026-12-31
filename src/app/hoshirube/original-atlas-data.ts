// Original Hoshirube root genres, paths and tiers from HACKSTAGE_GROST
// 15462e1bba2482967ad9a4779cd04efad8785cdf (worlds.ts, connections.ts, star-tiers.ts).
// Only the nine root genres are shown in this portfolio demo. No API or library data.
export type WorldLevel = 1 | 2
export type Tier = 0 | 1 | 2 // 0:三等星（その他） 1:二等星（水色） 2:一等星（黄色）
export type Scores = Record<string, number>

export interface World {
  id: string
  name: string
  description: string
  searchQuery: string
  level: WorldLevel
  parentId: string | null
  position: { x: number; y: number }
  color: string
}


const QUERY = {
  "phi": "哲学 入門",
  "his": "歴史 入門",
  "soc": "社会学 入門",
  "sci": "自然科学 入門",
  "tec": "テクノロジー 入門",
  "mon": "ものづくり 入門",
  "art": "芸術 入門",
  "lan": "言語学 入門",
  "lit": "文学 入門"
} as Record<string,string>
const l1 = (id: string, name: string, description: string, x: number, y: number, color: string): World =>
  ({ id, name, description, searchQuery: QUERY[id], level: 1, parentId: null, position: { x, y }, color })

export const GENRES: World[] = [
  l1('phi', '哲学', '当たり前を疑い、考え方そのものを見つめ直す世界', -0.9, 0.12, '#b9a8ff'),
  l1('his', '歴史', '過去の出来事から、いまの世界を読み解く', -0.6, -0.62, '#e6b980'),
  l1('soc', '社会', '人と社会のしくみを知る', -0.05, -0.75, '#7fd0c4'),
  l1('sci', '自然科学', '宇宙から物質まで、自然のしくみを探る', 0.78, 0.32, '#7fb6ff'),
  l1('tec', 'テクノロジー', 'コンピュータと情報技術の世界', 0.75, -0.55, '#8fd3ff'),
  l1('mon', 'ものづくり', 'アイデアを形にし、世界を変えていく', 0, 0, '#ffb867'),
  l1('art', '芸術', '美しさと表現の歴史にふれる', -0.7, 0.72, '#ff9fc2'),
  l1('lan', '言語', '言葉が見せる世界の違いを知る', 0.25, 0.74, '#a6e3a1'),
  l1('lit', '文学', '物語の世界に没頭する', -0.38, 0.4, '#d9a6ff'),
]

// 大ジャンル（Level 1）どうしの星座線
export const CONNECTIONS: [string, string][] = [
  ['mon', 'tec'], ['mon', 'art'], ['mon', 'sci'], ['phi', 'soc'], ['his', 'soc'], ['lan', 'lit'],
  ['lit', 'phi'], ['his', 'lit'], ['art', 'lit'], ['soc', 'tec'], ['sci', 'tec'], ['lan', 'soc'],
]

export const STAR_TIERS = [
  { name: '三等星', description: 'それ以外の星' },
  { name: '二等星', description: '水色の星' },
  { name: '一等星', description: '黄色の星' },
] as const

export const TIER_LABEL = STAR_TIERS.map(({ name, description }) => `${name} · ${description}`)

const tierForScore = (score: number): Tier => score >= 3 ? 2 : score >= 1 ? 1 : 0

/** 色は質問回答のスコアから決め、星をクリックしても等級は変えない。 */
export function starTiersFor(
  worlds: readonly Pick<World, 'id' | 'level' | 'parentId'>[],
  completedWorldIds: ReadonlySet<string>,
  syncTargetIds: ReadonlySet<string>,
  scores?: Scores,
  rankedThemeIds?: readonly string[],
): Record<string, Tier> {
  const apiRank = new Map<string, Tier>()
  rankedThemeIds?.forEach((id, index) => apiRank.set(id, index === 0 ? 2 : 1))

  return Object.fromEntries(worlds.map((world): [string, Tier] => [
    world.id,
    completedWorldIds.has(world.id) ? 2
      : syncTargetIds.has(world.id) ? 1
        : rankedThemeIds
          ? apiRank.get(world.parentId ?? world.id) ?? 0
          : scores
            ? tierForScore(scores[world.parentId ?? world.id] ?? 0)
            : world.level === 2 ? 1 : 0,
  ]))
}

const english: Record<string, [string, string]> = {
  phi: ['Philosophy','Question assumptions and explore how we think.'],
  his: ['History','Understand today by exploring the past.'],
  soc: ['Society','Explore people and social systems.'],
  sci: ['Natural science','Discover the natural world, from space to matter.'],
  tec: ['Technology','Explore computers and information technology.'],
  mon: ['Making','Turn ideas into things that change the world.'],
  art: ['Arts','Explore the history of beauty and expression.'],
  lan: ['Language','Discover how languages reveal different worlds.'],
  lit: ['Literature','Immerse yourself in stories.'],
}
export function localizedGenres(lang: 'ja'|'en'): World[] {
  return lang === 'ja' ? GENRES : GENRES.map(w => ({ ...w, name: english[w.id][0], description: english[w.id][1] }))
}
