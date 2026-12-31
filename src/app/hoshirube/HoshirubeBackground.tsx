'use client';

import { useEffect, useId } from 'react';
import { GENRES, CONNECTIONS } from './original-atlas-data';
import { hoshirubePassageMounted, hoshirubeRevealDelay } from './entranceTiming';
import { useWorldState } from '@/components/WorldStateProvider';
import { useStore } from '@/store';
import styles from './hoshirube-background.module.css';

// An illustration, not a simulation: the very same stars occupy the same
// viewport positions before and after the route change. No canvas or GPU setup.
function starfield() {
    let seed = 20261128;
    const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
    return Array.from({ length: 90 }, () => ({
        left: random() * 100, top: random() * 100, size: 1 + random() * 2,
        opacity: 0.3 + random() * 0.6, delay: random() * 4,
    }));
}
const stars = starfield();

// The actual nine genre positions/connection edges from Hoshirube, without
// labels or controls during the two-dimensional arrival animation.
const byId = new Map(GENRES.map(w => [w.id,w.position]));
function ArrivalConstellation() {
    const glow = useId();
    return <svg data-hoshi-arrival-atlas="" className={styles.arrivalAtlas} viewBox="-1.1 -1 2.2 2" aria-hidden="true">
        <defs><radialGradient id={glow}><stop offset="0" stopColor="#ffffff" stopOpacity="1"/><stop offset=".18" stopColor="#c0dbff" stopOpacity=".65"/><stop offset="1" stopColor="#9cc4ff" stopOpacity="0"/></radialGradient></defs>
        {CONNECTIONS.map(([a,b],i) => {
            const p=byId.get(a)!, q=byId.get(b)!;
            return <line key={a+b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} pathLength="1"
                className={styles.arrivalLine} style={{animationDelay: (0.25 + i * .10) + 's'}} />;
        })}
        {GENRES.map((w,i) => <g key={w.id} transform={`translate(${w.position.x} ${w.position.y})`}
            className={styles.arrivalPoint} style={{animationDelay:(i*.09)+'s'}}>
            <circle r=".12" fill={`url(#${glow})`} />
            <path d="M-.045 0H.045M0 -.045V.045" stroke="#ceebff" strokeWidth=".0045" strokeLinecap="round" />
            <circle r=".009" fill="#f0f7ff" />
        </g>)}
    </svg>;
}

export default function HoshirubeBackground({ passage = false }: { passage?: boolean }) {
    const { weather, season } = useWorldState();
    useEffect(() => {
        if (useStore.getState().transitionType !== 'hoshirube-sky') return;
        if (passage) {
            hoshirubePassageMounted();
            return;
        }
        // This effect runs only after the actual destination sky mounts.
        // Re-check the minimum in case the overlay mounted a little later.
        let timer = 0;
        const reveal = () => {
            if (useStore.getState().transitionType !== 'hoshirube-sky') return;
            const remaining = hoshirubeRevealDelay();
            if (remaining > 0) {
                timer = window.setTimeout(reveal, remaining + 16);
            } else {
                useStore.getState().setTransitionType('none');
            }
        };
        timer = window.setTimeout(reveal, Math.max(100, hoshirubeRevealDelay()));
        return () => window.clearTimeout(timer);
    }, [passage]);
    return (
        <div className={styles.sky} data-hoshi-sky={passage ? 'passage' : 'page'}
            data-weather={weather} data-season={season} aria-hidden="true">
            <div className={styles.stars}>
                {stars.map((s, i) => <span key={i} className={styles.star} style={{
                    left: s.left + '%', top: s.top + '%', width: s.size, height: s.size,
                    opacity: s.opacity, animationDelay: '-' + s.delay + 's',
                }} />)}
            </div>
            {passage && <ArrivalConstellation />}
            <span className={passage ? styles.passageMeteor : styles.meteor} />
        </div>
    );
}
