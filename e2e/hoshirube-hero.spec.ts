import { expect, test } from '@playwright/test';

test('the refined first view keeps a clear original mark, title, invitation and quiet external link', async ({ page }) => {
    await page.setViewportSize({ width:1280, height:800 });
    await page.goto('/hoshirube?lang=ja&weather=Rain&season=winter&seasonEvent=none', { waitUntil:'domcontentloaded' });
    const title = page.getByRole('heading', { name:'ほしるべ', level:1 });
    const hero = page.locator('main > section').first();
    const logo = hero.locator('img[src="/hoshirube/book-comet.webp"]');
    const open = page.getByRole('link', { name:/ほしるべを開く/ });
    await expect(title).toBeVisible();
    await expect(logo).toBeVisible();
    await expect(open).toBeVisible();
    const [mark, heading, button, horizon] = await Promise.all([
        logo.boundingBox(), title.boundingBox(), open.boundingBox(),
        hero.locator('[data-hoshi-horizon]').boundingBox(),
    ]);
    expect(mark!.width).toBeGreaterThanOrEqual(180);
    expect(heading!.y - (mark!.y + mark!.height)).toBeLessThan(16);
    expect(button!.height).toBeGreaterThanOrEqual(44);
    expect(horizon!.y - (button!.y + button!.height)).toBeGreaterThan(100);
    await open.focus();
    await expect(open).toBeFocused();
    await expect(open).toHaveCSS('outline-style','solid');
    await expect(open).toHaveAttribute('href','https://hoshirube.vercel.app/');
    await expect(open).toHaveAttribute('target','_blank');
    // Exercise keyboard activation of the real native anchor without making
    // CI depend on an external origin or Chromium's popup timing.
    await page.evaluate(() => {
        document.addEventListener('click', event => {
            const link = (event.target as Element).closest('a[href="https://hoshirube.vercel.app/"]');
            if (link instanceof HTMLAnchorElement) {
                event.preventDefault();
                document.documentElement.dataset.hoshiOpenTarget = link.href + '|' + link.target;
            }
        }, { once:true });
    });
    await open.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-hoshi-open-target','https://hoshirube.vercel.app/|_blank');
    await expect(page.getByRole('heading',{name:'ほしるべ',level:1})).toBeVisible();
});

test('the reduced-motion English hero and link remain readable on narrow and short viewports', async ({ page }) => {
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.setViewportSize({ width:320,height:740 });
    await page.goto('/hoshirube?lang=en', { waitUntil:'domcontentloaded' });
    const hero = page.locator('main > section').first();
    const title = page.getByRole('heading',{name:'Hoshirube',level:1});
    const open = page.getByRole('link',{name:/Open Hoshirube/});
    const tagline = hero.locator('p').first();
    await expect(title).toBeVisible();
    await expect(tagline).toHaveCSS('animation-name','none');
    await expect(open).toHaveCSS('animation-name','none');
    await expect(open).toHaveCSS('opacity','1');
    await expect(title.locator('span').first()).toHaveCSS('animation-name','none');
    for (const viewport of [{width:320,height:740},{width:844,height:390}]) {
        await page.setViewportSize(viewport);
        const box = await open.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
});
