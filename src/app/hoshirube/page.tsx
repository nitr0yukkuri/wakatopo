import Image from 'next/image';
import Link from 'next/link';
import ProjectLinks from '@/components/ProjectLinks';
import SeoJsonLd from '@/components/SeoJsonLd';
import { getLang, getPageMetadata, localizedPath, type SeoPageProps } from '@/lib/seo';
import HoshirubeBackground from './HoshirubeBackground';
import HoshirubeConstellation from './HoshirubeConstellation';
import styles from './hoshirube.module.css';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ searchParams }: SeoPageProps) {
    return getPageMetadata('hoshirube', searchParams);
}
const copy = {
    ja: {
        name: 'ほしるべ', back: 'ポートフォリオへ', tagline: <>本を通して、<br />まだ知らない「好き」に出会おう。</>,
        open: 'ほしるべを開く', details: '作品について', title: '読むほど、自分の星座になる。',
        about: '興味のあるテーマから本を探し、読んだ本を本棚に残す。読書を重ねると、星空に浮かぶ9つの分野に、自分だけの線がつながります。',
        method: '本体はNext.js・React・TypeScriptで開発。読了した本の分野と順序から線を組み立て、WebGLで星図に描きます。',
        role: '技育CAMP版ではテックリードを担当。', source: 'ソースコードを見る',
    },
    en: {
        name: 'Hoshirube', back: 'Portfolio', tagline: <>Discover your next interest,<br />one book at a time.</>,
        open: 'Open Hoshirube', details: 'About the project', title: 'A constellation shaped by your reading.',
        about: 'Follow a topic to a book and save what you read. As your bookshelf grows, lines connect the nine fields in your sky.',
        method: 'The app uses Next.js, React and TypeScript. Its WebGL star map links the fields of finished books in the order you read them.',
        role: 'I led the technical work on the Giiku CAMP edition.', source: 'View the source',
    },
} as const;
export default async function HoshirubePage({ searchParams }: SeoPageProps) {
    const lang = getLang(await searchParams);
    const t = copy[lang];
    return <>
        <SeoJsonLd page="hoshirube" lang={lang} />
        <HoshirubeBackground />
        <main lang={lang} className={styles.page}>
            <section className={styles.hero} aria-labelledby="hoshirube-title">
                <Link href={localizedPath('/',lang)} className={styles.back}><span aria-hidden="true">←</span> {t.back}</Link>
                <div className={styles.horizon} aria-hidden="true"><div className={styles.earth} data-hoshi-horizon /></div>
                <div className={styles.identity}>
                    <Image src="/hoshirube/book-comet.webp" width={160} height={119} alt="" preload unoptimized className={styles.logo} />
                    <h1 id="hoshirube-title" className={styles.title} aria-label={t.name}>
                        {Array.from(t.name).map((letter, index) => (
                            <span key={index} className={styles.letter} aria-hidden="true"
                                style={{ animationDelay: `${(index + 1) * 350}ms` }}>{letter}</span>
                        ))}
                    </h1>
                    <p className={styles.tagline}>{t.tagline}</p>
                    <a className={styles.open} href="https://hoshirube.vercel.app/" target="_blank" rel="noreferrer">{t.open} <span aria-hidden="true">↗</span></a>
                </div>
                <a href="#story" className={styles.down} aria-label={t.details}><span aria-hidden="true">↓</span></a>
            </section>
            <section id="story" className={styles.story} aria-labelledby="reading-title">
                <div className={styles.copy}>
                    <h2 id="reading-title">{t.title}</h2>
                    <p>{t.about}</p>
                    <div className={styles.notes}>
                        <p>{t.method}</p><p>{t.role}</p>
                        <a href="https://github.com/nitr0yukkuri/HACKSTAGE_GROST" target="_blank" rel="noreferrer">{t.source} ↗</a>
                    </div>
                </div>
                <HoshirubeConstellation lang={lang} />
            </section>
        </main>
        <ProjectLinks page="hoshirube" lang={lang} />
    </>;
}
