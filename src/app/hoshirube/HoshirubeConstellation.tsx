'use client';

import { useMemo, useRef, useState } from 'react';
import OriginalUniverseCanvas, { type ViewState } from './OriginalUniverseCanvas';
import { localizedGenres, starTiersFor } from './original-atlas-data';
import styles from './hoshirube-constellation.module.css';

const emptyIds = new Set<string>();
const demoReadIds = new Set(['art', 'lit', 'phi']);
// Static illustrative reading history. No real library data or backend access.
const readingLinks: { from: string; to: string; reason: 'reading-journey' }[] = [
    { from: 'art', to: 'lit', reason: 'reading-journey' },
    { from: 'lit', to: 'phi', reason: 'reading-journey' },
];
const demoScores = { tec: 3, mon: 1, sci: 1 };
const syncLinks: { from: string; to: string }[] = [];

export default function HoshirubeConstellation({ lang }: { lang: 'ja' | 'en' }) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const worlds = useMemo(() => localizedGenres(lang), [lang]);
    const tiers = useMemo(() => starTiersFor(worlds, demoReadIds, emptyIds, demoScores), [worlds]);
    const target = useRef<ViewState>({ x: 0, y: 0, z: 1 });
    const requestRender = useRef<() => void>(() => {});
    const selected = worlds.find(w => w.id === selectedId);
    return <figure className={styles.stage}>
        <figcaption className={styles.demo}>
            {lang === 'ja' ? '星図デモ' : 'Constellation demo'}
        </figcaption>
        <div className={styles.map} data-original-atlas="" data-reading-path="">
            <OriginalUniverseCanvas lang={lang} worlds={worlds} tiers={tiers} completedWorldIds={demoReadIds}
                suggestedIds={emptyIds} readingLinks={readingLinks} syncLinks={syncLinks}
                selectedId={selectedId} targetRef={target} requestRenderRef={requestRender} panelOpen={false}
                onPick={id => setSelectedId(id)} />
            <noscript><ul className={styles.staticList}>{worlds.map(w => <li key={w.id}>{w.name}</li>)}</ul></noscript>
        </div>
        <p className={styles.selection} aria-live="polite">{selected?.description ?? ''}</p>
    </figure>;
}
