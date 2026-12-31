import { expect, test } from '@playwright/test';

test('the work list enters the longer 2D sky and the original reading atlas is visible', async ({ page }) => {
    await page.goto('/?lang=ja&weather=Rain&season=summer', { waitUntil: 'domcontentloaded' });
    const work = page.locator('a[href^="/hoshirube"]').filter({ has: page.getByRole('heading', {name:'ほしるべ'}) });
    await expect(work).toHaveCount(1);
    await page.evaluate(() => {
        const time = { mounted: 0, removed: 0 };
        Object.assign(window, { hoshirubeTestTiming: time });
        const observer = new MutationObserver(() => {
            const passage = document.querySelector('[data-hoshi-arrival-atlas]');
            if (passage && !time.mounted) time.mounted = performance.now();
            if (!passage && time.mounted && !time.removed) {
                time.removed = performance.now();
                observer.disconnect();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    });
    await work.click();
    const passage = page.locator('[data-hoshi-sky="passage"]');
    await expect(passage).toHaveAttribute('data-weather','Rain');
    const entranceAtlas = passage.locator('[data-hoshi-arrival-atlas]');
    await expect(entranceAtlas).toBeVisible();
    const choreography = await entranceAtlas.evaluate(el => {
        const lines = el.querySelector('line')?.parentElement;
        const meteor = el.parentElement?.querySelector('[class*="passageMeteor"]');
        const timing = (node: Element | null | undefined) => node?.getAnimations()[0]?.effect?.getComputedTiming();
        return { star: timing(el)?.duration, linesEnd: timing(lines)?.endTime, meteorStart: timing(meteor)?.delay, meteorEnd: timing(meteor)?.endTime };
    });
    expect(choreography.star).toBeGreaterThanOrEqual(1300);
    expect(choreography.linesEnd).toBeGreaterThanOrEqual(2000);
    expect(choreography.meteorStart).toBeGreaterThanOrEqual(1800);
    expect(choreography.meteorEnd).toBeLessThan(4200);
    const coordinate = await passage.locator('span[style]').first().getAttribute('style');
    const sky = page.locator('[data-hoshi-sky="page"]');
    await expect(sky).toHaveAttribute('data-weather','Rain');
    await expect(sky).toHaveAttribute('data-season','summer');
    await expect(sky.locator('span[style]').first()).toHaveAttribute('style',coordinate!);
    await expect(passage).toHaveCount(0);
    const elapsed = await page.evaluate(() => {
        const { mounted, removed } = (window as unknown as { hoshirubeTestTiming: { mounted: number; removed: number } }).hoshirubeTestTiming;
        return removed - mounted;
    });
    expect(elapsed).toBeGreaterThanOrEqual(4000);
    const atlas = page.locator('[data-original-atlas]');
    await atlas.scrollIntoViewIfNeeded();
    await expect(atlas.locator('canvas')).toBeVisible();
    await expect(atlas.getByRole('button')).toHaveCount(9);
    await expect(page.locator('[data-reading-path]')).toBeVisible();
    await expect(page.getByRole('button',{name:'読んだあとの星座を見る'})).toHaveCount(0);
    await expect(page.locator('#story details')).toHaveCount(0);
    await expect(page.getByText('技育CAMP版ではテックリードを担当。')).toBeVisible();
    await expect(atlas.getByRole('button',{name:/哲学/})).toHaveCSS('opacity','1');
    await atlas.getByRole('button',{name:/哲学/}).click();
    await expect(atlas.getByRole('button',{name:/哲学/})).toHaveAttribute('aria-pressed','true');
    await expect(page.getByRole('link',{name:/ほしるべを開く/})).toHaveAttribute('href','https://hoshirube.vercel.app/');
});

test('English mobile menu supports reduced motion and keeps the star map within the viewport', async ({ page }) => {
    await page.setViewportSize({width:390,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang=en&weather=Snow&season=winter',{waitUntil:'domcontentloaded'});
    await page.locator('[aria-controls="top-left-menu-panel"]').click();
    const work = page.locator('#top-left-menu-panel').getByRole('link',{name:/HOSHIRUBE.*WORK 06/});
    await expect(work).toBeVisible();
    await page.evaluate(() => {
        const observer = new MutationObserver(() => {
            if (document.querySelector('[data-work-passage="hoshirube"]')) document.documentElement.dataset.seenHoshiPassage = 'yes';
        });
        observer.observe(document.body,{childList:true,subtree:true});
    });
    await work.click();
    await expect(page.locator('main[lang="en"]')).toBeVisible();
    await expect(page.locator('[data-hoshi-sky="page"]')).toHaveAttribute('data-season','winter');
    await expect(page.locator('html')).not.toHaveAttribute('data-seen-hoshi-passage','yes');
    await expect(page.getByText('I led the technical work on the Giiku CAMP edition.')).toBeVisible();
    await page.locator('[data-original-atlas]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-original-atlas]').getByRole('button',{name:/Philosophy/})).toHaveCSS('opacity','1');
    await page.locator('[data-original-atlas]').getByRole('button',{name:/Philosophy/}).click();
    await expect(page.locator('[data-original-atlas]').getByRole('button',{name:/Philosophy/})).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-reading-path]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('direct links hydrate without errors and tint only the two background lights', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const tones = async (weather: string, season: string) => {
        await page.goto('/hoshirube?lang=en&weather=' + weather + '&season=' + season);
        const sky = page.locator('[data-hoshi-sky="page"]');
        await expect(sky).toHaveAttribute('data-season', season);
        await page.locator('[data-original-atlas]').scrollIntoViewIfNeeded();
        await expect(page.locator('[data-reading-path]')).toBeVisible();
        return sky.evaluate(el => {
            const css = getComputedStyle(el);
            return [css.backgroundColor, css.getPropertyValue('--weather-glow'), css.getPropertyValue('--season-glow')];
        });
    };
    const summer = await tones('Rain','summer');
    const winter = await tones('Snow','winter');
    expect(summer[0]).toEqual(winter[0]);
    expect(summer[1]).not.toEqual(winter[1]);
    expect(summer[2]).not.toEqual(winter[2]);
    expect(errors).toEqual([]);
});

test('the original atlas keeps all nine themes available without WebGL', async ({ page }) => {
    await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        // Prevent only WebGL contexts, retaining the normal HTML fallback.
        HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
            if (type === 'webgl2' || type === 'webgl') return null;
            return Reflect.apply(getContext, this, [type, ...args]);
        } as typeof HTMLCanvasElement.prototype.getContext;
    });
    await page.setViewportSize({width:390,height:844});
    await page.goto('/hoshirube?lang=en');
    const atlas = page.locator('[data-original-atlas]');
    await atlas.scrollIntoViewIfNeeded();
    await expect(atlas.getByRole('status')).toContainText('This device cannot render the map.');
    await expect(atlas.getByRole('button')).toHaveCount(9);
    await atlas.getByRole('button', { name: /Technology/ }).click();
    await expect(atlas.getByRole('button', { name: /Technology/ })).toHaveAttribute('aria-pressed','true');
});

test('the 2D entrance stays visible until a slow destination is ready', async ({ page }) => {
    // Delay the actual RSC response, not the animation timer. The overlay
    // should cover the source until the destination can really render.
    let entered = false;
    let release: () => void = () => {};
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route(url => url.pathname === '/' && url.searchParams.has('seasonEvent') && url.searchParams.has('_rsc'), async route => {
        // Let the home URL normalization overlap the user's click.
        await new Promise(resolve => setTimeout(resolve, 1500));
        await route.continue();
    });
    await page.route(url => url.pathname === '/hoshirube' && url.searchParams.has('_rsc'), async route => {
        entered = true;
        await gate;
        await route.continue();
    });
    try {
        await page.goto('/?lang=ja&weather=Rain&season=summer', { waitUntil: 'domcontentloaded' });
        const work = page.locator('a[href^="/hoshirube"]').filter({ has: page.getByRole('heading', { name: 'ほしるべ' }) });
        await work.click();
        await expect.poll(() => entered).toBe(true);
        const passage = page.locator('[data-work-passage="hoshirube"]');
        await expect(passage).toBeVisible();
        // The previous watchdog would uncover the home screen at five seconds.
        await page.waitForTimeout(5300);
        await expect(passage).toBeVisible();
        const arrivalAtlas = passage.locator('[data-hoshi-arrival-atlas]');
        // All the original edges should be present together after the reveal.
        // Keep the stars softly visible even on a slower route, not as a
        // dashed loading indicator that eventually disappears.
        const edges = await arrivalAtlas.locator('line').evaluateAll(lines =>
            lines.map(line => ({ dash: getComputedStyle(line).strokeDasharray, opacity: getComputedStyle(line).strokeOpacity })));
        expect(edges).toHaveLength(12);
        expect(edges.every(edge => edge.dash === 'none')).toBe(true);
        expect(new Set(edges.map(edge => edge.opacity)).size).toBeGreaterThan(1);
        await expect(arrivalAtlas).toHaveCSS('opacity', '1');
        await expect(page.locator('[data-hoshi-sky="page"]')).toHaveCount(0);
        release();
        await expect(page.locator('[data-hoshi-sky="page"]')).toHaveAttribute('data-weather', 'Rain');
        await expect(passage).toHaveCount(0);
    } finally {
        release();
    }
});
