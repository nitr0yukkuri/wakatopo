'use client';

import { useId, useState } from 'react';
import styles from './hoshirube-constellation.module.css';

type Language = 'ja' | 'en';
// The original app's nine fields, arranged in the same relative positions.
// A fixed SVG viewBox keeps stars, labels and lines together at every size.
const worlds = [
    [50, 161, '哲学', 'Philosophy'], [108, 77, '歴史', 'History'],
    [219, 45, '社会', 'Society'], [390, 194, '自然科学', 'Natural science'],
    [386, 95, 'テクノロジー', 'Technology'], [227, 155, 'ものづくり', 'Making'],
    [91, 245, '芸術', 'Arts'], [285, 255, '言語', 'Language'],
    [160, 207, '文学', 'Literature'],
] as const;
const sample = [6, 8, 0]; // A sample reading journey, not a visitor's library.
const dust = Array.from({ length: 74 }, (_, n) => ({
    x: ((n + 7) * 1931 % 499) / 499 * 460,
    y: ((n + 11) ** 2 * 89 % 947) / 947 * 295,
    r: n % 7 === 0 ? 1.1 : .65,
}));
export default function HoshirubeConstellation({ lang }: { lang: Language }) {
    const [after, setAfter] = useState(false);
    const caption = useId();
    const ja = lang === 'ja';
    const mapTitle = (ja ? '9分野の星図' : 'Nine-field star map') + ': ' + (after
        ? (ja ? '読了例：芸術、文学、哲学を結ぶ星座' : 'Sample reading path: Arts, Literature, Philosophy')
        : (ja ? 'まだ線のない、最初の星空' : 'The first sky, before any reading connections'));
    return (
        <div className={styles.stage}>
            <svg className={styles.map} viewBox="0 0 460 295" role="img" aria-labelledby={caption}>
                <title id={caption}>{mapTitle}</title>
                <g fill="#a6bce0" opacity=".58">{dust.map((d,i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} />)}</g>
                {after && <polyline data-reading-path="" className={styles.path}
                    points={sample.map(i => worlds[i].slice(0,2).join(',')).join(' ')} pathLength="1" />}
                {worlds.map(([x,y,j,e],i) => {
                    const lit = after && sample.includes(i);
                    return <g key={e} transform={`translate(${x} ${y})`}>
                        <circle r={lit ? 9 : 6} fill={lit ? '#edcb83' : '#a9caff'} opacity=".10" />
                        <circle r={lit ? 3.5 : 2.4} fill={lit ? '#f7d99f' : '#bccde8'} />
                        <text x={x > 370 ? -10 : 10} y="4" textAnchor={x > 370 ? 'end':'start'}
                            className={styles.label}>{ja ? j : e}</text>
                    </g>;
                })}
            </svg>
            <button type="button" aria-pressed={after} className={styles.compare} onClick={() => setAfter(!after)}>
                <span aria-hidden="true">{after ? '✦' : '✧'}</span>
                {ja ? '読んだあとの星座を見る' : 'Show a sample reading path'}
            </button>
        </div>
    );
}
