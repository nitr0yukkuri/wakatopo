import SeoJsonLd from '@/components/SeoJsonLd';
import ProjectLinks from '@/components/ProjectLinks';
import { getPageMetadata, localizedPath, type SeoPageProps } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import GeoLocationBadge from '@/components/dom/GeoLocationBadge';

export const dynamic = 'force-dynamic';
type SearchParams = {
    lang?: string | string[];
};

const copyByLang = {
    ja: {
        returnToOrbit: 'Return to Portfolio',
        role: 'Software Engineer / Creative Developer',
        internship: 'INTERNSHIP WELCOME',
        sectionCareer: '経歴',
        careerText:
            'ECCコンピュータ専門学校在学（29卒）。3D・WebGLによる体験設計を軸に、Node.js/ExpressやGoによるAPI・リアルタイム通信、PostgreSQLによるデータ永続化、Docker・Cloud Run・Render向けのデプロイ構成まで、フロントエンドからバックエンドまで実装しています。',
        sectionAchievements: '実績',
        achievements: [
            '2025',
            '技育CAMP Vol.10 優秀賞 でんしょうお',
            '技育CAMP Vol.12 努力賞 きじょバト',
            'うめきたTechBase 最優秀賞 グルメイカー',
            '技育CAMP Vol.14 優秀賞 GitHub Planet',
            '技育博 Vol.5 展示 おてんきぐらし | グルメイカー',
            'ヒーローズ・リーグ 決勝進出 GitHub Planet',
            '2026',
            '技育博 Vol.6 企業賞(ウイングアーク1st) GitHub Planet',
            '技育CAMP Vol.19 最優秀賞 recaptchaゲーム',
            '技育CAMP 2026 ハッカソン Vol.5 優秀賞 技術釣り',
            '技育CAMP 2026 ハッカソン Vol.6 サポーターズ賞「俺を捌け！」',
            '機械学習基盤体験型2daysサイバーエージェントインターンシップ 参加',
            'CSS Winner SOTD WAKATO | Living Planet Portfolio',
            'CSS Winner Star GitHub Planet',
            '技育博 Vol.1 展示　recaptchagame',
            'Demo Stage 最優秀賞 GitHub Planet',
            'E展 企業賞 待つん屋',
            'HACK STAGE｜GROST vol.1 優秀賞 ほしるべ',
        ],
        sectionDev: '開発体制',
        devText:
            '個人で要件整理・UI設計・実装・デプロイまで一貫対応。必要に応じてAPI/DB連携まで対応可能。',
        sectionAvailability: '稼働可能時期',
        availabilityText:
            'インターン・業務委託ともに相談可。短期PoC/プロトタイプ案件は優先して調整可能。',
        sectionStrengths: 'カンファレンス',
        activities: [
            '2025',
            'フロントエンドカンファレンス 2025 参加',
            '2026',
            '技育祭2026【春】東京 参加（3/21–22）',
            '技育祭2026 名古屋 参加（4/26）',
            'TSKaigi 2026 参加（5/22–23）',
            '技育祭2026 福岡 参加（6/20）',
            '技育祭2026 関西 アンバサダー参加（7/11）',
            'STORES Tech Conf 2026 参加（8/31）',
            'DroidKaigi 2026 参加（9/1–3）',
            'iOSDC Japan 2026 参加（9/11–13）',
            'Go Conference 2026 参加',
            '技育祭2026【秋】東京 アンバサダー参加（10/10–11）',
            'フロントエンドカンファレンス関西2026 参加（10/12）',
            'Vue Fes Japan 2026 参加（10/24）',
            'Kotlin Fest 2026 学生スカラシップ参加（11/14）',
            'CloudNative Days Winter 2026 学生スカラシップ参加・LT登壇（11/18–19）',
            '2027',
            'PHPカンファレンス関西2026 当日スタッフ参加予定（1/16）',
            'JANOG59 若者支援プログラム採択・参加予定（1/20–22）',
        ],
    },
    en: {
        returnToOrbit: 'Return to Portfolio',
        role: 'Software Engineer / Creative Developer',
        internship: 'INTERNSHIP WELCOME',
        sectionCareer: 'CAREER',
        careerText:
            'I am currently studying at ECC Computer College (Class of 2029). I build interactive 3D web experiences while also working across APIs, real-time communication, data persistence with PostgreSQL, and deployment configurations for Docker, Cloud Run, and Render.',
        sectionAchievements: 'ACHIEVEMENTS',
        achievements: [
            '2025',
            'GeekCamp Vol.10 Excellence Award - Denshouo',
            'GeekCamp Vol.12 Effort Award - Kijobato',
            'Umeda TechBase Grand Prize - Gurumeiker',
            'GeekCamp Vol.14 Excellence Award - GitHub Planet',
            'Geek Expo Vol.5 Exhibition - Otenkigurashi | Gurumeiker',
            'Heroes League Finalist - GitHub Planet',
            '2026',
            'Geek Expo Vol.6 Corporate Award (WingArc 1st) - GitHub Planet',
            'GeekCamp Vol.19 Grand Prize - reCAPTCHA Game',
            'GeekCamp 2026 Hackathon Vol.5 Excellence Award - Gijutsu Tsuri',
            'GeekCamp 2026 Hackathon Vol.6 Supporters Award - Ore wo Sabake!',
            'CyberAgent 2-day Hands-on ML Platform Internship - Participant',
            'CSS Winner SOTD WAKATO | Living Planet Portfolio',
            'CSS Winner Star GitHub Planet',
            'Geek Expo Vol.1 Exhibition - recaptchagame',
            'Demo Stage Grand Prize - GitHub Planet',
            'E Exhibition Corporate Award - Matsunya',
            'HACK STAGE | GROST vol.1 Excellence Award - Hoshirube',
        ],
        sectionDev: 'DEVELOPMENT STYLE',
        devText:
            'I handle projects end-to-end as an individual, from requirement definition and UI design to implementation and deployment. I can also cover API and database integration when needed.',
        sectionAvailability: 'AVAILABILITY',
        availabilityText:
            'Open to both internships and contract work. Short-term PoC and prototype projects can be prioritized.',
        sectionStrengths: 'CONFERENCES',
        activities: [
            '2025',
            'Frontend Conference 2025 - Participant',
            '2026',
            'Geek Festival 2026 [Spring] Tokyo - Participant (Mar 21–22)',
            'Geek Festival 2026 Nagoya - Participant (Apr 26)',
            'TSKaigi 2026 - Participant (May 22–23)',
            'Geek Festival 2026 Fukuoka - Participant (Jun 20)',
            'Geek Festival 2026 Kansai - Ambassador (Jul 11)',
            'STORES Tech Conf 2026 - Attended (Aug 31)',
            'DroidKaigi 2026 - Attended (Sep 1–3)',
            'iOSDC Japan 2026 - Attended (Sep 11–13)',
            'Go Conference 2026 - Attended',
            'Geek Festival 2026 [Autumn] Tokyo - Ambassador (Oct 10–11)',
            'Frontend Conference Kansai 2026 - Attended (Oct 12)',
            'Vue Fes Japan 2026 - Attended (Oct 24)',
            'Kotlin Fest 2026 - Student Scholarship Recipient (Nov 14)',
            'CloudNative Days Winter 2026 - Student Scholarship Recipient / Lightning Talk Speaker (Nov 18–19)',
            '2027',
            'PHP Conference Kansai 2026 - Event Staff (Planned, Jan 16)',
            'JANOG59 - Youth Support Program Recipient (Planned, Jan 20–22)',
        ],
    },
} as const;

export async function generateMetadata({ searchParams }: SeoPageProps) {
    return getPageMetadata('about', searchParams);
}

export default async function AboutPage({
    searchParams,
}: {
    searchParams?: Promise<SearchParams>;
}) {
    const resolvedSearchParams = (await searchParams) ?? {};
    const langParam = Array.isArray(resolvedSearchParams.lang)
        ? resolvedSearchParams.lang[0]
        : resolvedSearchParams.lang;
    const lang = langParam === 'en' ? 'en' : 'ja';
    const t = copyByLang[lang];

    return (
        <main lang={lang} className="relative min-h-dvh bg-[#050505] text-white overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-900/20 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none" />

            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_10%,transparent_100%)] opacity-20" />

            <SeoJsonLd page="about" lang={lang} />
            <nav className="relative z-50 p-6 md:p-12">
                <Link href={localizedPath('/', lang)} className="inline-flex items-center gap-3 text-sm font-mono tracking-widest text-cyan-500 hover:text-white transition-colors group">
                    <span className="w-6 h-[1px] bg-cyan-500 group-hover:bg-white transition-colors" />
                    {t.returnToOrbit}
                </Link>
            </nav>

            <section className="relative z-10 container mx-auto px-6 md:px-12 pb-10 md:pb-14 max-w-6xl">
                <div className="rounded-3xl border border-cyan-500/20 bg-black/35 backdrop-blur-md p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <Image
                                src="/avatar.webp"
                                alt="WAKATO icon"
                                width={64}
                                height={64}
                                sizes="64px"
                                priority
                                className="h-16 w-16 rounded-2xl border border-cyan-400/30 bg-black/40 object-cover"
                            />
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">WAKATO</h1>
                                <p className="mt-1 text-cyan-300 text-sm md:text-base font-mono">{t.role}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 text-[10px] font-mono tracking-[0.2em]">
                            <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-cyan-300">CLASS OF 2029</span>
                            <GeoLocationBadge />
                            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-gray-300">{t.internship}</span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 items-start gap-3 text-sm font-mono">
                        <div className="flex flex-col gap-3">
                            <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <h2 className="text-cyan-300 text-xs tracking-widest mb-3">{t.sectionCareer}</h2>
                                <p className="text-gray-300 leading-relaxed">{t.careerText}</p>
                            </article>

                            <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <h2 className="text-cyan-300 text-xs tracking-widest mb-3">{t.sectionAvailability}</h2>
                                <p className="text-gray-300 leading-relaxed">{t.availabilityText}</p>
                            </article>
                        </div>



                        <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                            <h2 className="text-cyan-300 text-xs tracking-widest mb-3">{t.sectionAchievements}</h2>
                            <ul className="text-gray-300 space-y-2 leading-relaxed text-xs">
                                {t.achievements.map((item) => (
                                    <li key={item} className={item === '2026' ? 'pt-1 text-cyan-200' : undefined}>{item}</li>
                                ))}
                            </ul>
                        </article>

                        <div className="flex flex-col gap-3">
                            <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <h2 className="text-cyan-300 text-xs tracking-widest mb-3">{t.sectionDev}</h2>
                                <p className="text-gray-300 leading-relaxed">{t.devText}</p>
                            </article>

                            <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <h2 className="text-cyan-300 text-xs tracking-widest mb-3">{t.sectionStrengths}</h2>
                                <ul className="text-gray-300 space-y-2 leading-relaxed text-xs">
                                    {t.activities.map((item) => (
                                        <li key={item} className={/^\d{4}$/.test(item) ? 'pt-1 text-cyan-200' : undefined}>{item}</li>
                                    ))}
                                </ul>
                            </article>
                        </div>

                    </div>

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
            </section>
            <ProjectLinks page="about" lang={lang} />
        </main>
    );
}
