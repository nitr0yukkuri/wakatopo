import { expect, test } from '@playwright/test';

test('the concept and original atlas are followed by compact project credits', async ({ page }) => {
    await page.setViewportSize({ width:1280, height:800 });
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.goto('/hoshirube?lang=ja&weather=Rain&season=winter',{waitUntil:'domcontentloaded'});
    const story = page.locator('#story');
    const title = story.getByRole('heading',{name:'読書の軌跡を、星空に。'});
    await expect(title).toBeVisible();
    await expect(story.getByText('気になる星から、本に出会う。', { exact:false })).toBeVisible();
    const atlas = story.locator('[data-original-atlas]');
    const figure = atlas.locator('..');
    await expect(figure.getByText('星図デモ',{exact:true})).toBeVisible();
    await expect(story.getByText('読了後の星座の一例')).toHaveCount(0);
    await expect(atlas.getByRole('button')).toHaveCount(9);
    const titleBox = (await title.boundingBox())!;
    const atlasBox = (await atlas.boundingBox())!;
    expect(atlasBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
    const source = story.getByRole('link',{name:'GitHubでソースコードを見る'});
    await expect(source).toHaveAttribute('href','https://github.com/nitr0yukkuri/HACKSTAGE_GROST');
    expect((await source.boundingBox())!.y).toBeGreaterThan(atlasBox.y + atlasBox.height);
    for (const tech of ['Next.js','React','TypeScript','WebGL']) {
        await expect(story.getByRole('listitem').filter({ hasText:new RegExp('^'+tech.replace('.', '\\.')+'$') })).toHaveCount(1);
    }
    await expect(story.getByText('Tech Lead',{exact:true})).toBeVisible();
    await expect(page.locator('footer')).toHaveCSS('background-image',/linear-gradient/);
    await expect(page.locator('footer')).toHaveCSS('border-top-width','0px');
    const footer = page.locator('footer');
    await expect(footer.getByRole('navigation',{name:'作品とプロフィール'})).toHaveCount(0);
    await expect(footer.getByRole('navigation',{name:'パンくず'}).getByRole('link',{name:'WAKATO | Living Planet'})).toHaveAttribute('href','/');
    await expect(footer.getByRole('navigation',{name:'Language'}).getByRole('link',{name:'English'})).toHaveAttribute('href','/hoshirube?lang=en');
    await expect(footer.getByRole('link')).toHaveCount(3);
    // The compact desktop footer must not run beneath the fixed sound control.
    const english = await footer.getByRole('link',{name:'English'}).boundingBox();
    const sound = await page.getByRole('button',{name:'Start sound'}).boundingBox();
    expect(english!.x + english!.width).toBeLessThan(sound!.x);
});

test('small English layout keeps the map stacked and keyboard interaction intact', async ({ page }) => {
    await page.setViewportSize({width:320,height:740});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/hoshirube?lang=en',{waitUntil:'domcontentloaded'});
    const story = page.locator('#story');
    const title = story.getByRole('heading',{name:'Your reading, written in the stars.'});
    const atlas = story.locator('[data-original-atlas]');
    await expect(title).toBeVisible();
    await expect(atlas.getByRole('button')).toHaveCount(9);
    const titleBox = (await title.boundingBox())!;
    const atlasBox = (await atlas.boundingBox())!;
    expect(atlasBox.y).toBeGreaterThan(titleBox.y + titleBox.height);
    expect(atlasBox.x).toBeGreaterThanOrEqual(0);
    expect(atlasBox.x+atlasBox.width).toBeLessThanOrEqual(320);
    const figure = atlas.locator('..');
    await expect(figure.getByText('Constellation demo',{exact:true})).toBeVisible();
    const star = atlas.getByRole('button',{name:/Philosophy/});
    await star.focus();
    await expect(star).toBeFocused();
    await star.press('Enter');
    await expect(star).toHaveAttribute('aria-pressed','true');
    await expect(figure.locator('[aria-live="polite"]')).toContainText('Question assumptions and explore how we think.');
    await expect(story.getByText('Tech Lead',{exact:true})).toBeVisible();
    await expect(story.getByRole('link',{name:'View source on GitHub'})).toBeVisible();
    const footer = page.locator('footer');
    await expect(footer.getByRole('navigation',{name:'Explore portfolio'})).toHaveCount(0);
    await expect(footer.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:'WAKATO | Living Planet'})).toHaveAttribute('href','/?lang=en');
    await expect(footer.getByRole('navigation',{name:'Language'}).getByRole('link',{name:'日本語'})).toHaveAttribute('href','/hoshirube');
    await expect(footer.getByRole('link')).toHaveCount(3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('the shared footer still lists other projects outside Hoshirube', async ({ page }) => {
    await page.goto('/about?lang=en',{waitUntil:'domcontentloaded'});
    const footer = page.locator('footer');
    const related = footer.getByRole('navigation',{name:'Explore portfolio'});
    await expect(related).toBeVisible();
    await expect(related.getByRole('link',{name:'GitHub Planet'})).toHaveAttribute('href','/github-planet?lang=en');
    await expect(related.getByRole('link',{name:'Hoshirube'})).toHaveAttribute('href','/hoshirube?lang=en');
    await expect(footer.getByRole('navigation',{name:'Language'})).toBeVisible();
});
