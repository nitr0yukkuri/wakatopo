// Keep the intentional animation separate from network/route loading.
// The module is used only by the client-side Work 06 entrance.
// Let the constellation settle before the late meteor, then hold the
// completed sky briefly. This minimum never postpones the route request.
export const HOSHIRUBE_ENTRANCE_MS = 4200;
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
