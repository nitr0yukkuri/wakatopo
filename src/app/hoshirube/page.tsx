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
        open: 'ほしるべを開く', details: '作品について', title: '読書の軌跡を、星空に。',
        about: '気になる星から、本に出会う。読書の足あとが星を結び、自分だけの星座になる。',
        source: 'GitHubでソースコードを見る',
    },
    en: {
        name: 'Hoshirube', back: 'Portfolio', tagline: <>Discover your next interest,<br />one book at a time.</>,
        open: 'Open Hoshirube', details: 'About the project', title: 'Your reading, written in the stars.',
        about: 'Follow a star to discover a book. Your reading trail connects the stars, forming a constellation of your own.',
        source: 'View source on GitHub',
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
                <div className={styles.experience}>
                    <div className={styles.copy}>
                        <h2 id="reading-title">{t.title}</h2>
                        <p>{t.about}</p>
                    </div>
                    <HoshirubeConstellation lang={lang} />
                </div>
                {/* Keep the product experience separate from the implementation credits,
                    as on the other work pages, without introducing another card or tab. */}
                <div className={`${styles.notes} ${styles.credits}`}>
                    <dl className={`${styles.creditList} ${styles.techCredit}`}>
                        <dt>TECH STACK</dt>
                        <dd className={styles.stack}>
                            <ul>
                                {['Next.js', 'React', 'TypeScript', 'WebGL'].map(tech => <li key={tech}>{tech}</li>)}
                            </ul>
                        </dd>
                    </dl>
                    <dl className={`${styles.creditList} ${styles.roleCredit}`}>
                        <dt>ROLE</dt>
                        <dd>Tech Lead</dd>
                    </dl>
                    <a className={styles.github} aria-label={t.source}
                        href="https://github.com/nitr0yukkuri/HACKSTAGE_GROST" target="_blank" rel="noreferrer">
                        GitHub <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </section>
        </main>
        <ProjectLinks page="hoshirube" lang={lang} showRelatedWorks={false} />
    </>;
}
