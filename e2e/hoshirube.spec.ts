import { expect, test } from '@playwright/test';

test('the work list enters the same 2D sky and the reading sample is reversible', async ({ page }) => {
    await page.goto('/?lang=ja&weather=Rain&season=summer', { waitUntil: 'domcontentloaded' });
    const work = page.locator('a[href^="/hoshirube"]').filter({ has: page.getByRole('heading', {name:'ほしるべ'}) });
    await expect(work).toHaveCount(1);
    await work.click();
    const passage = page.locator('[data-hoshi-sky="passage"]');
    await expect(passage).toHaveAttribute('data-weather','Rain');
    const coordinate = await passage.locator('span[style]').first().getAttribute('style');
    const sky = page.locator('[data-hoshi-sky="page"]');
    await expect(sky).toHaveAttribute('data-weather','Rain');
    await expect(sky).toHaveAttribute('data-season','summer');
    await expect(sky.locator('span[style]').first()).toHaveAttribute('style',coordinate!);
    await expect(passage).toHaveCount(0);
    const sample = page.getByRole('button',{name:'読んだあとの星座を見る'});
    await expect(page.locator('[data-reading-path]')).toHaveCount(0);
    await sample.click();
    await expect(sample).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-reading-path]')).toBeVisible();
    await sample.click();
    await expect(page.locator('[data-reading-path]')).toHaveCount(0);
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
    await page.getByRole('button',{name:'Show a sample reading path'}).click();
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
        await page.getByRole('button', { name: 'Show a sample reading path' }).click();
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
