import { expect, test } from '@playwright/test';

test('mobile entrance gently forms the constellation, then a fleeting meteor streaks down-left', async ({ page }) => {
    await page.setViewportSize({ width:390, height:844 });
    // Warm the actual dynamic page first so the race this test covers
    // (arrival while the source is still dissolving) is reproducible.
    await page.goto('/hoshirube?lang=ja&weather=Rain&season=winter&seasonEvent=none',{waitUntil:'domcontentloaded'});
    await expect(page.locator('[data-hoshi-sky="page"]')).toBeVisible();
    await page.goto('/?lang=ja&weather=Rain&season=winter&seasonEvent=none',{waitUntil:'domcontentloaded'});
    await page.locator('a[href^="/hoshirube"]').filter({
        has:page.getByRole('heading',{name:'ほしるべ',exact:true}),
    }).click();
    const sky = page.locator('[data-hoshi-sky="passage"]');
    const meteor = sky.locator('[data-hoshi-arrival-meteor]');
    await expect(sky).toBeVisible();
    await expect(meteor).toHaveCount(1);
    const timing = await meteor.evaluate(el => {
        const sky = el.closest('[data-hoshi-sky="passage"]')!;
        const atlas = sky.querySelector('[data-hoshi-arrival-atlas]')!;
        const lines = sky.querySelector('[data-hoshi-arrival-lines]')!;
        const timing = (node:Element) => node.getAnimations()[0].effect!.getComputedTiming();
        const stars = timing(atlas), edges = timing(lines), trail = timing(el);
        const animation = el.getAnimations()[0];
        // Inspect two actual CSS animation positions deterministically. This
        // avoids hard-coding hashed CSS classes or sampling a busy CI runner
        // at a particular millisecond. Resume the original playhead at once.
        const saved = animation.currentTime;
        const sample = (percent:number) => {
            animation.currentTime = Number(trail.delay) + Number(trail.duration) * percent;
            const rect = el.getBoundingClientRect();
            // The head is the left/lower end of the original rotated tail.
            return {x:rect.left,y:rect.bottom,opacity:Number(getComputedStyle(el).opacity)};
        };
        animation.pause();
        const early = sample(.25), late = sample(.70);
        animation.currentTime = saved;
        animation.play();
        return { starsEnd:Number(stars.endTime), linesEnd:Number(edges.endTime), meteorStart:Number(trail.delay),
            meteorEnd:Number(trail.endTime), early, late, viewport:{w:innerWidth,h:innerHeight} };
    });
    expect(timing.starsEnd).toBeGreaterThanOrEqual(1500);
    expect(timing.linesEnd).toBeGreaterThan(timing.starsEnd);
    expect(timing.meteorStart).toBeGreaterThanOrEqual(timing.linesEnd+500);
    expect(timing.meteorEnd - timing.meteorStart).toBeGreaterThanOrEqual(500);
    expect(timing.meteorEnd - timing.meteorStart).toBeLessThanOrEqual(800);
    expect(4800 - timing.meteorEnd).toBeGreaterThanOrEqual(1000);
    expect(timing.early.opacity).toBeGreaterThan(.7);
    expect(timing.late.opacity).toBeGreaterThan(.55);
    expect(timing.early.x - timing.late.x).toBeGreaterThan(35);
    expect(timing.late.y - timing.early.y).toBeGreaterThan(25);
    for (const sample of [timing.early,timing.late]) {
        expect(sample.x).toBeGreaterThan(timing.viewport.w*.48);
        expect(sample.x).toBeLessThan(timing.viewport.w);
        expect(sample.y).toBeGreaterThan(0);
        expect(sample.y).toBeLessThan(timing.viewport.h*.5);
    }

    await expect(page.locator('[data-hoshi-sky="page"]')).toBeVisible();
    // The real destination may already be mounted, but its identity and
    // story must not flash through the entry veil.
    const content = page.locator('main:has(#hoshirube-title)');
    await expect(content).toHaveCSS('visibility','hidden');
    await expect(page.locator('footer')).toHaveCSS('visibility','hidden');
    await expect(sky).toHaveAttribute('data-hoshi-exiting','true');
    await expect(content).toHaveCSS('visibility','visible');
    // The overlay still covers the destination as its atlas separately
    // dissolves; the real page is not replaced by a blank intermediate state.
    await expect(sky.locator('[data-hoshi-arrival-layer]')).toHaveCSS('transition-property','opacity');
    await expect(sky).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('going back after destination mount releases the interrupted sky and scroll lock', async ({ page }) => {
    await page.goto('/?lang=ja&weather=Clear&season=winter&seasonEvent=none',{waitUntil:'domcontentloaded'});
    const work = page.locator('a[href^="/hoshirube"]').filter({
        has:page.getByRole('heading',{name:'ほしるべ',exact:true}),
    });
    await work.click();
    const passage = page.locator('[data-hoshi-sky="passage"]');
    await expect(passage).toBeVisible();
    await expect(page.locator('[data-hoshi-sky="page"]')).toBeVisible();
    await expect(passage).toBeVisible();
    await page.evaluate(() => history.back());
    await page.waitForURL(url=>url.pathname==='/');
    await expect(passage).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveClass(/overflow-hidden/);
    await expect(work).toBeVisible();
});
