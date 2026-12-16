import SeoJsonLd from '@/components/SeoJsonLd';
import { getPageMetadata, type SeoPageProps } from '@/lib/seo';
import { fetchPlanetData } from '@/lib/actions';
import { Suspense } from 'react';
import ClientInitializer from '@/components/ClientInitializer';
import HomeBackgroundLayers from '@/components/HomeBackgroundLayers';
import WorksList from '@/components/dom/WorksList';
import WeatherDebugSelector from '@/components/dom/WeatherDebugSelector';
import NomineeToast from '@/components/dom/NomineeToast';
import TopLeftMenu from '../components/dom/TopLeftMenu';
import Link from 'next/link';
import type { SeasonEventType, SeasonType, WeatherType } from '@/store';
import { parseWorldStateRecord, resolveWorldState } from '@/lib/worldState';

type SupportedLang = 'ja' | 'en';

type SearchParams = {
  lang?: string | string[];
  weather?: string | string[];
  season?: string | string[];
  seasonEvent?: string | string[];
};

const copyByLang = {
  ja: {
    systemOnline: 'SYSTEM ONLINE',
    target: 'TARGET: NITR0YUKKURI',
    heroTagline: 'Code breathes with the atmosphere.',
    nomineeLabel: 'CSS WINNER 2026',
    nomineeTitle: 'ここまで見てくれてありがとう。',
    nomineeDesc: 'Site of the Day を取れました。ありがとうございます。',
    nomineeCta: '受賞ページを見る',
    conceptLabel: '01 / CONCEPT',
    conceptLeadBefore: '静的な「情報の羅列」から、息づく',
    conceptLeadHighlight: '「体験」',
    conceptLeadAfter: 'へ。',
    conceptDesc: 'WAKATO（わかと）の個人ポートフォリオ。Next.js、Three.js、React Three Fiber、WebGL・GLSLで、大阪の天候、季節、時間帯が息づく世界を制作。作品ごとのモーションや音を通して、開発したプロダクトを体験として伝えます。',
    worksLabel: '02 / SELECTED WORKS',
    canDoLabel: '03 / WHAT I CAN DO',
    askLabel: 'WHAT YOU CAN ASK',
    askItems: [
      'インタラクティブなLPやコーポレートサイト制作',
      '3D・アニメーション表現を活用した没入感のあるUI開発',
      'リアルタイム通信を使ったゲームやツール開発',
      'フロントからバックエンドまで一気通貫での開発',
      'IoT × AI を組み合わせたプロトタイプ・PoC開発',
    ],
    endSignal: '04 / END SIGNAL',
    footerText1: 'ECCコンピュータ専門学校 在学（29卒）。特定領域に閉じるのではなく、プロダクト価値を届けるために必要な領域を横断できるSWEを目指しています。',
    footerText2: 'UI/UX、3D表現、API設計、データ設計まで、ユーザー体験から逆算して必要な技術を選び、設計から実装、改善まで担えるエンジニアを目指しています。',
    designedIn: 'DESIGNED IN OSAKA.',
    works: [
      { id: '01', title: 'GitHub Planet', cat: 'THREE.JS / VISUALIZATION', desc: 'GitHubのコミット数を惑星として可視化する3Dビジュアライザー。' },
      { id: '02', title: 'おてんきぐらし', cat: 'NEXT.JS / PWA', desc: '今いる場所の天気が、アプリの世界に自動で反映される生活シミュレーション。雨は雨粒、雷はフラッシュ、雪は降雪モーションとして表現される。' },
      { id: '03', title: 'ColdKeep', cat: 'AI / IOT', desc: '水筒を振る音で残量の3段階推定を目指す、実験的なAIプロトタイプ。' },
      { id: '04', title: 'reCAPTCHA Game', cat: 'REACT / GO / WEBSOCKET', desc: '60秒以内に何回「人間」を証明できる？対戦型認証ゲーム。' },
      { id: '05', title: 'でんしょうお', cat: 'REACT / SUPABASE', desc: '小さな幸せを魚に乗せて流す、癒しと分かち合いのSNS。' },
      { id: '06', title: 'ほしるべ', cat: 'BOOK DISCOVERY / CONSTELLATION MAP', desc: '本と興味から、まだ知らないジャンルへつながる星座型の読書探索プロジェクト。' },
    ],
  },
  en: {
    systemOnline: 'SYSTEM ONLINE',
    target: 'TARGET: NITR0YUKKURI',
    heroTagline: 'Code breathes with the atmosphere.',
    nomineeLabel: 'CSS WINNER 2026',
    nomineeTitle: 'Thanks for scrolling all the way down.',
    nomineeDesc: 'I won Site of the Day. Thank you for checking it out.',
    nomineeCta: 'View CSS Winner',
    conceptLabel: '01 / CONCEPT',
    conceptLeadBefore: 'From a static list of information to a ',
    conceptLeadHighlight: 'breathing planet',
    conceptLeadAfter: '.',
    conceptDesc: 'WAKATO is a software engineer and creative developer in Osaka. Built with Next.js, Three.js, React Three Fiber and GLSL, this interactive portfolio brings weather, seasons and time into a living WebGL world. Explore projects through motion, sound and distinct transitions.',
    worksLabel: '02 / SELECTED WORKS',
    canDoLabel: '03 / WHAT I CAN DO',
    askLabel: 'WHAT YOU CAN ASK',
    askItems: [
      'Interactive LP and corporate website development',
      'Immersive UI development with 3D and animation expression',
      'Game and tool development using real-time communication',
      'End-to-end development from frontend to backend',
      'Prototype and PoC development combining IoT and AI',
    ],
    endSignal: '04 / END SIGNAL',
    footerText1: 'I aim to become a software engineer who is not limited to one specific layer, but can work across the areas needed to deliver product value.',
    footerText2: 'Class of 2029. I want to choose the right technologies from the user experience backward, from UI/UX and 3D expression to API and data design.',
    designedIn: 'DESIGNED IN OSAKA.',
    works: [
      { id: '01', title: 'GitHub Planet', cat: 'THREE.JS / VISUALIZATION', desc: 'A 3D visualizer where GitHub commit count becomes planetary terrain in real time. Each line of code uplifts the landscape.' },
      { id: '02', title: 'Otenkigurashi', cat: 'NEXT.JS / PWA', desc: 'A lifestyle simulation where local weather is reflected directly into the app world: rain droplets, thunder flashes, and snow motions.' },
      { id: '03', title: 'ColdKeep', cat: 'AI / IOT', desc: 'An experimental AI prototype exploring three-level bottle fill estimation from smartphone recordings of shaking sounds.' },
      { id: '04', title: 'reCAPTCHA Game', cat: 'REACT / GO / WEBSOCKET', desc: 'How many times can you prove you are human in 60 seconds? A competitive authentication game.' },
      { id: '05', title: 'Denshouo', cat: 'REACT / SUPABASE', desc: 'A gentle SNS where small happiness is sent away on fish, made for healing and sharing.' },
      { id: '06', title: 'Hoshirube', cat: 'BOOK DISCOVERY / CONSTELLATION MAP', desc: 'A constellation-based book discovery experience connecting readers’ interests with new fields.' },
    ],
  },
} as const;

export async function generateMetadata({ searchParams }: SeoPageProps) {
  return getPageMetadata('home', searchParams);
}

export const revalidate = 1800;

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const data = await fetchPlanetData();
  const resolvedSearchParams = (await searchParams) ?? {};
  const langParam = Array.isArray(resolvedSearchParams.lang)
    ? resolvedSearchParams.lang[0]
    : resolvedSearchParams.lang;
  const lang: SupportedLang = langParam === 'en' ? 'en' : 'ja';
  const routeWorldState = parseWorldStateRecord(resolvedSearchParams);
  const initialWorldState = resolveWorldState(routeWorldState, {
    weather: data.weather,
    season: data.season,
    seasonEvent: data.seasonEvent,
  });
  const initialWeather = initialWorldState.weather;
  const initialSeason = initialWorldState.season;
  const initialSeasonEvent = initialWorldState.seasonEvent;
  const t = copyByLang[lang];
  const hudWeatherLabel = initialWeather === 'Morning' ? 'CLEAR' : initialWeather.toUpperCase();

  const works = t.works.map((work) => ({ ...work }));

    return (
    <main
      lang={lang}
      data-world-weather={initialWeather}
      data-world-season={initialSeason}
      data-world-season-event={initialSeasonEvent}
      className="relative w-full min-h-[100dvh] text-white font-sans bg-[#050505]"
      style={{ userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
    >
      <SeoJsonLd page="home" lang={lang} />
      <ClientInitializer
        initialWeather={initialWeather as WeatherType}
        initialSeason={initialSeason as SeasonType}
        initialSeasonEvent={initialSeasonEvent as SeasonEventType}
        initialActivity={data.activityLevel}
      />

      <HomeBackgroundLayers />

      {/* === FIXED HUD UI === */}
      <div className="fixed inset-0 z-50 pointer-events-none p-6 md:p-8 flex flex-col justify-between text-xs font-mono tracking-widest text-gray-500">
        {/* Top Left */}
        <Suspense fallback={null}>
          <TopLeftMenu />
        </Suspense>

        {/* Top Right */}
        <div className="absolute top-6 right-4 sm:right-6 md:right-8 text-right flex flex-col gap-1 pointer-events-auto w-fit" style={{ touchAction: 'pan-y' }}>
          <div className="flex items-center justify-end gap-1.5 text-[10px] font-mono tracking-widest text-gray-400">
            <Link href="/" hrefLang="ja" lang="ja" className={lang === 'ja' ? 'text-cyan-300' : 'hover:text-gray-200 transition-colors'}>JP</Link>
            <span className="text-gray-700">/</span>
            <Link href="/?lang=en" hrefLang="en" lang="en" className={lang === 'en' ? 'text-cyan-300' : 'hover:text-gray-200 transition-colors'}>ENG</Link>
          </div>
        </div>

        {/* Bottom HUD Container */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end w-full gap-6 md:gap-0 pointer-events-none">
          {/* Bottom Left */}
          <div className="flex flex-col gap-1 w-full md:w-auto opacity-50 hover:opacity-100 md:opacity-100 transition-opacity pointer-events-none">
            <div className="flex flex-col gap-1 border-l border-gray-800 pl-4">
              <div className="flex gap-4">
                <span className="w-12">LOC</span>
                <span className="text-gray-300">OSAKA, JP</span>
              </div>
              <div className="flex gap-4">
                <span className="w-12">WTHR</span>
                <span className={initialWeather === 'Rain' ? 'text-blue-400' : 'text-orange-400'}>
                  {hudWeatherLabel}
                </span>
              </div>
              <div className="flex gap-4">
                <span className="w-12">ACTV</span>
                <span className="text-white">{(data.activityLevel * 100).toFixed(0)}%</span>
              </div>
            </div>
            <div className="w-fit">
              <WeatherDebugSelector />
            </div>
          </div>

        </div>
      </div>

      {/* === SCROLLABLE CONTENT === */}
      <div className="relative z-10 w-full pointer-events-none md:pointer-events-auto">

        {/* HERO */}
        <section className="h-[100dvh] min-h-[100dvh] flex items-center justify-center pointer-events-auto md:pointer-events-none">
          <div className="text-center space-y-4 md:space-y-6">
            <h1 className="text-6xl md:text-9xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-transparent opacity-80">
              <span className="sr-only">WAKATO — </span>LIVING<br />PLANET
            </h1>
            <p className="text-sm md:text-base text-gray-400 font-mono">
              {t.heroTagline}
            </p>
          </div>
        </section>

        {/* PHILOSOPHY */}
        <section className="py-32 px-6 md:px-20 max-w-4xl mx-auto pointer-events-auto">
          <h2 className="text-cyan-500 text-xs font-mono mb-8 block">{t.conceptLabel}</h2>
          <p className="max-w-3xl text-2xl md:text-4xl font-light leading-[1.35] text-gray-200 text-balance">
            {t.conceptLeadBefore}<span className="text-white font-normal border-b border-cyan-500/50">{t.conceptLeadHighlight}</span>{t.conceptLeadAfter}
          </p>
          <p className="mt-8 text-sm text-gray-500 leading-relaxed max-w-2xl font-mono text-pretty">
            {t.conceptDesc}
          </p>
        </section>

        {/* WORKS */}
        <section className="pt-32 pb-48 md:pb-32 bg-black/40 backdrop-blur-sm pointer-events-auto border-y border-white/5 relative z-40">
          <div className="container mx-auto px-6 md:px-20">
            <h2 className="text-cyan-500 text-xs font-mono mb-12 block">{t.worksLabel}</h2>

            <Suspense fallback={null}>
              <WorksList works={works} />
            </Suspense>
          </div>
        </section>

        {/* SKILLS & CAN DO */}
        <section className="py-24 px-6 md:px-20 pointer-events-auto">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-cyan-500 text-xs font-mono mb-12 block">{t.canDoLabel}</h2>

            <div className="relative grid md:grid-cols-2 gap-8 md:gap-12">
              <div className="hidden md:block pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 h-[92%] w-px bg-gradient-to-b from-transparent via-cyan-500/25 to-transparent" />

              {/* Left: Tech Stack */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-7">
                <h3 className="text-sm font-mono tracking-widest text-gray-400 mb-6 border-l border-cyan-500 pl-4">TECH STACK</h3>
                <div className="space-y-4 font-mono text-xs">
                  {([
                    { label: 'Frontend', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'] },
                    { label: '3D / Creative', items: ['Three.js', 'React Three Fiber', 'WebGL', 'GLSL', 'Framer Motion'] },
                    { label: 'Backend', items: ['Node.js', 'Go', 'PostgreSQL'] },
                    { label: 'Other', items: ['WebSocket', 'Docker', 'PWA', 'Figma'] },
                  ] as { label: string; items: string[] }[]).map(({ label, items }) => (
                    <div key={label} className="flex gap-4 items-start">
                      <span className="text-gray-600 w-24 shrink-0 pt-0.5">{label}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map(item => (
                          <span key={item} className="border border-white/10 bg-white/5 px-2 py-0.5 rounded text-gray-300">{item}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: What you can ask + Awards */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-7">
                <h3 className="text-sm font-mono tracking-widest text-gray-400 mb-6 border-l border-cyan-500 pl-4">{t.askLabel}</h3>
                <ul className="space-y-3 font-mono text-sm text-gray-300">
                  {t.askItems.map((item, i) => (
                    <li key={i} className="grid grid-cols-[auto_1fr] gap-3 items-start rounded-lg px-2 py-1.5 hover:bg-white/5 transition-colors">
                      <span className="text-cyan-500 leading-6">→</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-8 border-t border-white/5">
                  <h3 className="text-xs font-mono tracking-widest text-gray-600 mb-4">AWARDS</h3>
                  <ul className="space-y-2 font-mono text-xs text-gray-400">
                    <li><span className="text-yellow-400">★ {lang === 'en' ? 'Grand Prize' : '最優秀賞'}</span> — {lang === 'en' ? 'GeekCamp Vol.19 / Umeda TechBase' : '技育CAMP Vol.19 / うめきたTechBase'}</li>
                    <li><span className="text-yellow-400">★ {lang === 'en' ? 'Excellence Award' : '優秀賞'}</span> — {lang === 'en' ? 'GeekCamp Vol.10, Vol.14' : '技育CAMP Vol.10, Vol.14'}</li>
                    <li><span className="text-orange-400">◆ {lang === 'en' ? 'Finalist' : '決勝進出'}</span> — {lang === 'en' ? 'Heroes League 2025' : 'ヒーローズ・リーグ 2025'}</li>
                    <li><span className="text-cyan-300">◆ {lang === 'en' ? 'Corporate Award' : '企業賞'}</span> — {lang === 'en' ? 'Geek Expo Vol.6 (WingArc 1st)' : '技育博 Vol.6（ウイングアーク１ｓｔ）'}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-24 px-6 md:px-20 bg-[#050505] pointer-events-auto border-t border-white/5">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-start gap-8">
              <div>
                <span className="text-cyan-500 text-xs font-mono tracking-[0.28em]">{t.endSignal}</span>
                <p className="mt-4 text-sm md:text-base text-gray-400 leading-relaxed font-mono max-w-xl">
                  {t.footerText1}<br />
                  {t.footerText2}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="https://x.com/0ts_st"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-mono tracking-widest text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors"
                  >
                    X
                  </a>
                  <a
                    href="https://www.instagram.com/0ts_st/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-mono tracking-widest text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors"
                  >
                    Instagram
                  </a>
                  <a
                    href="https://discord.gg/ZUzsuH3cuA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-mono tracking-widest text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors"
                  >
                    Discord Community
                  </a>
                  <a
                    href="https://github.com/nitr0yukkuri"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono tracking-widest text-gray-200 hover:border-cyan-400/40 hover:text-cyan-300 transition-colors"
                  >
                    GitHub
                  </a>
                  <a
                    href="mailto:nakatawakato@gmail.com"
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono tracking-widest text-gray-200 hover:border-cyan-400/40 hover:text-cyan-300 transition-colors"
                  >
                    Contact
                  </a>
                </div>
              </div>
              <div className="w-full md:w-auto md:text-right">
                <NomineeToast
                  href="https://www.csswinner.com/details/wakato-3d-portfolio/19159"
                  label={t.nomineeLabel}
                  title={t.nomineeTitle}
                  description={t.nomineeDesc}
                  cta={t.nomineeCta}
                />
                <p className="text-[10px] text-gray-700 font-mono text-left md:text-right">
                  © 2026 WAKATO. ALL RIGHTS RESERVED.<br />
                  {t.designedIn}
                </p>
              </div>
            </div>
          </div>
        </footer>

      </div>
    </main>
  );
}
