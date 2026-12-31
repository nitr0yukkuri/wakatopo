import { expect, test } from '@playwright/test';

declare global {
    interface Window {
        oceanBubbleClock: { first: number | null; latest: number | null };
    }
}

test('ocean bubbles advance their GPU clock, not just their draw count', async ({ page }) => {
    // Read the material actually used for drawing. Inspecting a React prop or
    // counting requestAnimationFrames would pass even if the sprite is frozen.
    await page.addInitScript(() => {
        const state = { first: null as number | null, latest: null as number | null };
        Object.assign(window, { oceanBubbleClock: state });
        const proto = window.WebGL2RenderingContext?.prototype;
        if (!proto) return;
        const drawArrays = proto.drawArrays;
        proto.drawArrays = function (mode, first, count) {
            if (mode === this.POINTS && (state.first === null || (state.latest ?? 0) - state.first < 0.2)) {
                const program = this.getParameter(this.CURRENT_PROGRAM) as WebGLProgram | null;
                if (program && this.getAttribLocation(program, 'speed') >= 0 && this.getAttribLocation(program, 'seed') >= 0) {
                    const location = this.getUniformLocation(program, 'uTime');
                    if (location) {
                        const value = this.getUniform(program, location) as number;
                        state.first ??= value;
                        state.latest = value;
                    }
                }
            }
            drawArrays.call(this, mode, first, count);
        };
    });
    await page.goto('/denshouo?lang=ja&weather=Rain&season=winter&seasonEvent=none');
    const available = await page.evaluate(() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return false;
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return true;
    });
    test.skip(!available, 'No WebGL2 context: this device uses the CSS atmosphere.');
    await expect.poll(() => page.evaluate(() => {
        const { first, latest } = window.oceanBubbleClock;
        return first !== null && latest !== null ? latest - first : 0;
    }), { timeout: 20_000 }).toBeGreaterThan(0.15);
});
