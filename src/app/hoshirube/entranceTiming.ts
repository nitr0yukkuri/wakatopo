// Keep the intentional animation separate from network/route loading.
// The module is used only by the client-side Work 06 entrance.
// Stars gather first, the meteor crosses second, and the completed sky
// rests for ~0.65s before the destination begins its separate dissolve.
// This deadline never postpones the actual navigation request.
export const HOSHIRUBE_ENTRANCE_MS = 4800;
let revealAfter = 0;

export function beginHoshirubeEntrance() {
    revealAfter = performance.now() + HOSHIRUBE_ENTRANCE_MS;
}

export function hoshirubePassageMounted() {
    revealAfter = Math.max(revealAfter, performance.now() + HOSHIRUBE_ENTRANCE_MS);
}

export function hoshirubeRevealDelay() {
    return Math.max(0, revealAfter - performance.now());
}
