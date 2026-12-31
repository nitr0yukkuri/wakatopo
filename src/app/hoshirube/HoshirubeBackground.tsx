'use client';

import { useEffect } from 'react';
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

export default function HoshirubeBackground({ passage = false }: { passage?: boolean }) {
    const { weather, season } = useWorldState();
    useEffect(() => {
        if (passage || useStore.getState().transitionType !== 'hoshirube-sky') return;
        const timer = window.setTimeout(() => {
            if (useStore.getState().transitionType === 'hoshirube-sky') {
                useStore.getState().setTransitionType('none');
            }
        }, 100);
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
            <span className={passage ? styles.passageMeteor : styles.meteor} />
        </div>
    );
}
