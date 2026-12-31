import { expect, test } from '@playwright/test';

test('weather and seasons colour the static sky without changing its stars', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/hoshirube?lang=ja&weather=Rain&season=autumn&seasonEvent=none');
    const sky = page.locator('[data-hoshi-sky="page"]');
    await expect(sky).toHaveAttribute('data-weather', 'Rain');
    await expect(sky).toHaveAttribute('data-season', 'autumn');

    // Exercise every token on the actual mounted CSS. URL propagation is
    // exercised separately by the route/entrance tests in hoshirube.spec.ts.
    const states = await sky.evaluate(el => {
        const weather = el.getAttribute('data-weather')!;
        const season = el.getAttribute('data-season')!;
        const collect = () => {
            const style = getComputedStyle(el);
            const star = el.querySelector<HTMLElement>('span[style]')!;
            return {
                base: style.backgroundColor,
                image: style.backgroundImage,
                weather: style.getPropertyValue('--weather-glow').trim(),
                season: style.getPropertyValue('--season-glow').trim(),
                depth: style.getPropertyValue('--weather-depth').trim(),
                stars: el.querySelectorAll('span[style]').length,
                firstStar: star.getAttribute('style'),
                starColor: getComputedStyle(star).backgroundColor,
                motion: getComputedStyle(star).animationName,
            };
        };
        el.setAttribute('data-season', 'winter');
        const weatherStates = ['Clear', 'Night', 'Rain', 'Clouds', 'Snow', 'Thunder', 'Morning'].map(value => {
            el.setAttribute('data-weather', value);
            return collect();
        });
        el.setAttribute('data-weather', 'Night');
        const seasonStates = ['spring', 'summer', 'autumn', 'winter'].map(value => {
            el.setAttribute('data-season', value);
            return collect();
        });
        el.setAttribute('data-weather', weather);
        el.setAttribute('data-season', season);
        return { weatherStates, seasonStates };
    });
    expect(new Set(states.weatherStates.map(s => s.image)).size).toBe(7);
    expect(new Set(states.seasonStates.map(s => s.image)).size).toBe(4);
    expect(new Set(states.weatherStates.map(s => s.depth)).size).toBeGreaterThan(3);
    for (const state of [...states.weatherStates, ...states.seasonStates]) {
        expect(state.base).toBe('rgb(5, 10, 23)');
        expect(state.stars).toBe(90);
        expect(state.firstStar).toBe(states.weatherStates[0].firstStar);
        expect(state.starColor).toBe(states.weatherStates[0].starColor);
        expect(state.motion).toBe('none');
    }
});

test('the night palette remains a readable background on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/hoshirube?lang=ja&weather=Morning&season=autumn&seasonEvent=none');
    await expect(page.locator('[data-hoshi-sky="page"]')).toHaveAttribute('data-weather', 'Morning');
    await expect(page.getByRole('heading', {name:'ほしるべ', level:1})).toBeVisible();
    await expect(page.getByRole('link', {name:'ほしるべを開く'})).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
