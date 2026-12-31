'use client';

import { useEffect, useId, useRef } from 'react';
import { useIsPresent } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { GENRES, CONNECTIONS, starTiersFor } from './original-atlas-data';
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

// The nine genre positions and edges come from Hoshirube. Match the original
// UniverseCanvas demo's three star tiers, line alpha and point shader: a white
// core, cubic radial falloff and softly tapered rays. SVG keeps the entrance
// purely two-dimensional; the interactive WebGL atlas on the work page is separate.
const byId = new Map(GENRES.map(w => [w.id,w.position]));
const arrivalTiers = starTiersFor(GENRES, new Set(['art', 'lit', 'phi']), new Set(), { tec: 3, mon: 1, sci: 1 });
const pointTiers = [
    { color: '#737fad', radius: .046, brightness: .5, lineAlpha: .1 },
    { color: '#40c2ff', radius: .078, brightness: .85, lineAlpha: .28 },
    { color: '#ffb866', radius: .12, brightness: 1, lineAlpha: .7 },
] as const;

function ArrivalConstellation() {
    const glow = useId();
    return <svg data-hoshi-arrival-atlas="" className={styles.arrivalAtlas} viewBox="-1.1 -1 2.2 2" aria-hidden="true">
        <defs>
            {pointTiers.map(({ color }, tier) => <radialGradient key={tier} id={`${glow}-${tier}`}>
                <stop offset="0" stopColor="#ffffff" />
                <stop offset=".07" stopColor="#ffffff" />
                <stop offset=".14" stopColor={color} stopOpacity=".51" />
                <stop offset=".25" stopColor={color} stopOpacity=".34" />
                <stop offset=".5" stopColor={color} stopOpacity=".1" />
                <stop offset=".75" stopColor={color} stopOpacity=".013" />
                <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>)}
            <radialGradient id={`${glow}-ray`}>
                <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
                <stop offset=".17" stopColor="#dbeeff" stopOpacity=".65" />
                <stop offset=".52" stopColor="#b6d5ff" stopOpacity=".23" />
                <stop offset="1" stopColor="#9cc4ff" stopOpacity="0" />
            </radialGradient>
        </defs>
        <g className={styles.arrivalLines} data-hoshi-arrival-lines>
            {CONNECTIONS.map(([a,b]) => {
                const p=byId.get(a)!, q=byId.get(b)!;
                const tier = Math.min(arrivalTiers[a], arrivalTiers[b]);
                return <line key={a+b} x1={p.x} y1={p.y} x2={q.x} y2={q.y}
                    className={styles.arrivalLine} strokeOpacity={pointTiers[tier].lineAlpha} />;
            })}
        </g>
        {GENRES.map((w,i) => {
            const tier = arrivalTiers[w.id];
            const { radius, brightness } = pointTiers[tier];
            return <g key={w.id} transform={`translate(${w.position.x} ${w.position.y})`}>
                <g opacity={brightness}>
                    <g className={styles.arrivalPoint} style={{animationDelay: (-i * .47) + 's'}}>
                        <circle r={radius} fill={`url(#${glow}-${tier})`} />
                        <ellipse rx={radius * .88} ry={radius * .035} fill={`url(#${glow}-ray)`} opacity=".65" />
                        <ellipse rx={radius * .035} ry={radius * .88} fill={`url(#${glow}-ray)`} opacity=".65" />
                    </g>
                </g>
            </g>;
        })}
    </svg>;
}

export default function HoshirubeBackground({ passage = false }: { passage?: boolean }) {
    const { weather, season } = useWorldState();
    const isPresent = useIsPresent();
    const pathname = usePathname();
    const hasReachedDestination = useRef(false);
    useEffect(() => {
        if (!passage || !isPresent || useStore.getState().transitionType !== 'hoshirube-sky') return;
        if (pathname === '/hoshirube') {
            hasReachedDestination.current = true;
        } else if (hasReachedDestination.current) {
            // A back/forward navigation after the destination appeared must
            // not leave the sky covering the now-visible source. An arrival
            // that has not yet resolved still uses the existing watchdog.
            useStore.getState().setTransitionType('none');
        }
    }, [passage, isPresent, pathname]);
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
            data-weather={weather} data-season={season}
            data-hoshi-exiting={passage && !isPresent ? true : undefined} aria-hidden="true">
            <div className={styles.stars}>
                {stars.map((s, i) => <span key={i} className={styles.star} style={{
                    left: s.left + '%', top: s.top + '%', width: s.size, height: s.size,
                    opacity: s.opacity, animationDelay: '-' + s.delay + 's',
                }} />)}
            </div>
            {passage && <div className={styles.arrivalLayer} data-hoshi-arrival-layer><ArrivalConstellation /></div>}
            <span className={passage ? styles.passageMeteor : styles.meteor}
                data-hoshi-arrival-meteor={passage ? true : undefined} />
        </div>
    );
}
