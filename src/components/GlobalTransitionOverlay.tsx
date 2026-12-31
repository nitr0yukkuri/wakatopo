'use client';

import { useStore } from '@/store';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useWorldState } from '@/components/WorldStateProvider';
import HoshirubeBackground from '@/app/hoshirube/HoshirubeBackground';
import SeasonalAtmosphereOverlay from '@/components/dom/SeasonalAtmosphereOverlay';

// Lazy load all transition canvases — only loaded when triggered
const WarpEffectCanvas = dynamic(() => import('@/components/canvas/WarpEffectCanvas'), { ssr: false });
const CloudAscentCanvas = dynamic(() => import('@/components/canvas/CloudAscentCanvas'), { ssr: false });
const FreezeTransitionCanvas = dynamic(() => import('@/components/canvas/FreezeTransitionCanvas'), { ssr: false });
const RainTransitionCanvas = dynamic(() => import('@/components/canvas/RainTransitionCanvas'), { ssr: false });
const SnowTransitionCanvas = dynamic(() => import('@/components/canvas/SnowTransitionCanvas'), { ssr: false });
const HeavyCloudTransitionCanvas = dynamic(() => import('@/components/canvas/HeavyCloudTransitionCanvas'), { ssr: false });
const ThunderTransitionCanvas = dynamic(() => import('@/components/canvas/ThunderTransitionCanvas'), { ssr: false });
const SunburstTransitionCanvas = dynamic(() => import('@/components/canvas/SunburstTransitionCanvas'), { ssr: false });
const WaveTransitionCanvas = dynamic(() => import('@/components/canvas/WaveTransitionCanvas'), { ssr: false });
const MoonriseTransitionCanvas = dynamic(() => import('@/components/canvas/MoonriseTransitionCanvas'), { ssr: false });
const CaptchaLockTransitionCanvas = dynamic(() => import('@/components/canvas/CaptchaLockTransitionCanvas'), { ssr: false });

export default function GlobalTransitionOverlay() {
    const { transitionType, setTransitionType } = useStore();
    const effectiveWorldState = useWorldState();
    const effectiveWeather = effectiveWorldState.weather;
    const effectiveSeason = effectiveWorldState.season;
    const effectiveSeasonEvent = effectiveWorldState.seasonEvent;
    const isWeatherTransition = ['rain', 'snow', 'sunburst', 'flash', 'heavy-cloud', 'moonrise'].includes(transitionType);

    useEffect(() => {
        if (transitionType === 'none') return;

        // HMR or an interrupted route change can leave the overlay mounted.
        // The normal navigation timers finish sooner; this is only a safety net.
        // Hoshirube starts loading as soon as the passage begins. Give an aborted
        // or stalled network request a bounded recovery window; normal arrivals
        // are released by their destination, not by this watchdog.
        const watchdog = window.setTimeout(() => setTransitionType('none'), transitionType === 'hoshirube-sky' ? 15_000 : 5000);
        return () => window.clearTimeout(watchdog);
    }, [setTransitionType, transitionType]);

    useEffect(() => {
        // トランジション中はスクロールを無効化
        if (transitionType !== 'none') {
            document.body.classList.add('overflow-hidden');
        } else {
            document.body.classList.remove('overflow-hidden');
        }

        return () => {
            document.body.classList.remove('overflow-hidden');
        };
    }, [transitionType]);

    return (
        <AnimatePresence mode="wait">
            {transitionType === 'hoshirube-sky' && (
                <motion.div key="hoshirube-sky" data-work-passage="hoshirube"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.75, ease: 'easeInOut' } }}
                    exit={{ opacity: 0, transition: { duration: 0.85, ease: 'easeInOut' } }}
                    className="fixed inset-0 z-9999 pointer-events-auto" aria-hidden="true">
                    <HoshirubeBackground passage />
                </motion.div>
            )}
            {transitionType === 'warp' && (
                <motion.div
                    key="warp"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.35 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-[#000000]"
                >
                    <WarpEffectCanvas />
                </motion.div>
            )}

            {transitionType === 'cloud' && (
                <motion.div
                    key="cloud"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-transparent"
                >
                    <CloudAscentCanvas />
                </motion.div>
            )}

            {/* Otenki Gurashi: Rain Transition */}
            {transitionType === 'rain' && (
                <motion.div
                    key="rain"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-transparent"
                >
                    <RainTransitionCanvas />
                </motion.div>
            )}

            {/* Otenki Gurashi: Snow Transition */}
            {transitionType === 'snow' && (
                <motion.div
                    key="snow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-transparent"
                >
                    <SnowTransitionCanvas />
                </motion.div>
            )}

            {/* Otenki Gurashi: Sunburst (Clear/Morning) Transition */}
            {transitionType === 'sunburst' && (
                <motion.div
                    key="sunburst"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9 }}
                    className="fixed inset-0 z-9999 pointer-events-auto"
                >
                    <SunburstTransitionCanvas worldState={effectiveWorldState} />
                </motion.div>
            )}

            {/* Otenki Gurashi: Flash (Thunder) Transition */}
            {transitionType === 'flash' && (
                <motion.div
                    key="flash"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2 }}
                    className="fixed inset-0 z-9999 pointer-events-auto"
                >
                    <ThunderTransitionCanvas />
                </motion.div>
            )}

            {/* Otenki Gurashi: Heavy Cloud (Clouds) Transition */}
            {transitionType === 'heavy-cloud' && (
                <motion.div
                    key="heavy-cloud"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.3 }}
                    className="fixed inset-0 z-9999 pointer-events-auto"
                >
                    <HeavyCloudTransitionCanvas />
                </motion.div>
            )}

            {transitionType === 'wave' && (
                <motion.div
                    key="wave"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="fixed inset-0 z-9999 pointer-events-auto"
                >
                    <WaveTransitionCanvas />
                </motion.div>
            )}

            {/* Night Transition */}
            {transitionType === 'moonrise' && (
                <motion.div
                    key="moonrise"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.35 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-[#010208]"
                >
                    <MoonriseTransitionCanvas />
                </motion.div>
            )}

            {/* Freeze Transition (ColdKeep) */}
            {transitionType === 'freeze' && (
                <motion.div
                    key="freeze"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="fixed inset-0 z-[9999] pointer-events-none bg-[#020b16]"
                >
                    <FreezeTransitionCanvas />
                </motion.div>
            )}

            {transitionType === 'captcha-lock' && (
                <motion.div
                    key="captcha-lock"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.1 }}
                    className="fixed inset-0 z-9999 pointer-events-auto bg-[#02040b]"
                >
                    <CaptchaLockTransitionCanvas />
                </motion.div>
            )}

            {isWeatherTransition && (
                <SeasonalAtmosphereOverlay season={effectiveSeason} seasonEvent={effectiveSeasonEvent} weather={effectiveWeather} />
            )}
        </AnimatePresence>
    );
}
