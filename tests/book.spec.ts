import { expect, test } from '@playwright/test';

test('production chapters and assets load beneath a repository path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto('/course/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Living Book of AI Engineering');
  const links = await page.getByRole('navigation', { name: 'Chapter navigation' }).getByRole('link').all();
  expect(links).toHaveLength(18);
  for (const link of links) {
    const target = await link.getAttribute('href');
    await link.click();
    await expect(page).toHaveURL(`/course/${target}`);
    await expect(page.locator('.prose pre').first()).toBeVisible();
    await expect(page.locator('.katex-error')).toHaveCount(0);
  }
  await page.goto('/course/#lora');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('LoRA & low-rank adaptation');
  await expect(page.locator('.katex-display')).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  expect(errors).toEqual([]);
});

test('bookmarks, theme, progress and resume persist after reload', async ({ page }) => {
  await page.goto('/course/#quantization');
  await page.getByRole('button', { name: 'Bookmark chapter' }).click();
  await page.getByRole('button', { name: 'Mark as read' }).click();
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(page.getByRole('button', { name: 'Remove chapter bookmark' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Bookmarks' }).click();
  await expect(page.getByRole('main').getByRole('link', { name: /Quantization/ })).toBeVisible();
  await page.getByRole('link', { name: 'The Living Book' }).click();
  await expect(page.getByRole('link', { name: 'Continue reading' })).toHaveAttribute('href', '#quantization');
  await page.getByRole('link', { name: 'Continue reading' }).click();
  await page.getByRole('button', { name: 'Remove chapter bookmark' }).click();
  await page.getByRole('button', { name: 'Marked as read' }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0');
  await page.getByRole('link', { name: 'Bookmarks' }).click();
  await expect(page.getByText('Bookmark a chapter', { exact: false })).toBeVisible();
});

test('animation plays, pauses, steps and resets', async ({ page }) => {
  await page.goto('/course/#transformers');
  const status = page.locator('.controls [role=status]');
  await expect(status).toHaveText('Step 1 of 3');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(status).toHaveText('Step 2 of 3');
  await page.getByRole('button', { name: 'Play animation' }).click();
  await expect(status).toHaveText('Step 3 of 3', { timeout: 7000 });
  await page.getByRole('button', { name: 'Pause animation' }).click();
  await expect(status).toHaveText('Step 3 of 3');
  await page.getByRole('button', { name: 'Reset animation' }).click();
  await expect(status).toHaveText('Step 1 of 3');
  await page.getByRole('button', { name: 'Previous step' }).click();
  await expect(status).toHaveText('Step 3 of 3');
  await page.getByRole('button', { name: 'Query 3' }).click();
  await expect(page.getByRole('button', { name: 'Query 3' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('output')).toContainText('2.2');
});

test('cosine updates with angle and stays fixed under positive scaling', async ({ page }) => {
  await page.goto('/course/#cosine');
  const result = page.locator('output');
  await expect(result).toContainText('0.707');
  await page.locator('.lab-fields').getByRole('slider', { name: /Length/ }).press('End');
  await expect(result).toContainText('0.707');
  await expect(result).toContainText('2.121');
  await page.getByRole('slider', { name: /Angle/ }).press('End');
  await expect(result).toContainText('-1.000');
  await page.getByText('Show solution').click();
  await expect(page.getByText('Dot product ranks the longer vector higher', { exact: false })).toBeVisible();
});

test('mobile chapter navigation and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/course/');
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(await overflow()).toBe(false);
  await page.getByRole('button', { name: 'Play cover illustration' }).click();
  await expect(page.locator('.cover-art .signal').first()).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Open chapter navigation' }).click();
  await page.getByRole('navigation', { name: 'Chapter navigation' }).getByRole('link', { name: /Inside the transformer/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inside the transformer');
  await expect(page.getByRole('button', { name: 'Open chapter navigation' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Chapter navigation' })).toBeHidden();
  await expect(page.locator('.katex-display')).toBeVisible();
  expect(await overflow()).toBe(false);
});

test('vector-search animations explain the scores and load downloadable GIFs', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/course/#vector-search');
  const ranking = page.locator('[data-topic="vector-search"]');
  await expect(ranking).toContainText('Plot the query and documents');
  await ranking.getByRole('button', { name: 'Next step' }).click();
  await expect(ranking).toContainText('each document’s x-coordinate');
  await expect(ranking.locator('.search-result b')).toHaveText(['0.00', '0.80', '1.00']);
  await ranking.getByRole('button', { name: 'Next step' }).click();
  await expect(ranking.locator('.search-result b')).toHaveText(['1.00', '0.80', '0.00']);
  await expect(ranking.locator('.selected-result')).toHaveCount(2);
  const graph = page.locator('[data-topic="graph"]');
  await graph.getByRole('button', { name: /Step 4/ }).click();
  await expect(graph).toContainText('Stop at F');
  const download = graph.getByRole('link', { name: 'Download GIF' });
  await expect(download).toHaveAttribute('download', 'graph.gif');
  const gifUrl = await download.getAttribute('href');
  expect(gifUrl).toBeTruthy();
  const response = await page.request.get(new URL(gifUrl!, page.url()).href);
  expect((await response.body()).subarray(0, 6).toString()).toMatch(/^GIF8[79]a$/);
  await graph.getByRole('button', { name: 'View GIF' }).click();
  await expect(graph.getByRole('img')).toBeVisible();
  await graph.getByRole('button', { name: 'Hide GIF' }).click();
  await expect(graph.locator('img')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('tutorial starts with foundations, links prerequisites, and preserves course history', async ({ page }) => {
  await page.goto('/course/');
  await page.getByRole('link', { name: 'Start reading' }).click();
  await expect(page).toHaveURL('/course/#ai');
  await page.getByRole('navigation', { name: 'Adjacent chapters' }).getByRole('link', { name: 'Numbers, vectors & matrices' }).click();
  await expect(page.getByRole('navigation', { name: 'Prerequisites' }).getByRole('link', { name: 'What is AI?' })).toHaveAttribute('href', '#ai');

  await page.goto('/course/#capstone');
  await expect(page.getByRole('navigation', { name: 'Prerequisites' }).getByRole('link', { name: 'Evaluating AI systems' })).toHaveAttribute('href', '#evaluation');
  await page.locator('.prose').getByRole('link', { name: 'RAG', exact: true }).click();
  await expect(page).toHaveURL('/course/#rag');
  await expect(page.getByRole('navigation', { name: 'Prerequisites' }).getByRole('link', { name: 'Vector databases & search' })).toHaveAttribute('href', '#vector-search');

  await page.goto('/course/#contents');
  await page.getByText('Original course history', { exact: true }).click();
  await expect(page.locator('.course-history')).toContainText('Skipped');
  await expect(page.locator('.course-history')).toContainText('Pending · next');
  await page.goto('/course/#local');
  await page.getByRole('button', { name: 'Mark as read' }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0');
});

test('each chapter opens a working subject-specific experiment', async ({ page }) => {
  const cases = [
    ['ai','Verified lookup','Correct.'],
    ['learning','Always predict billing','Memorize IDs'],
    ['tools','input','Denied'],
    ['evaluation','Retrieval','Correct.'],
    ['capstone','Resolve access paraphrase','2/3 checks pass'],
    ['language-models','Choose most likely','Use'],
  ];
  for (const [id,action,result] of cases) {
    await page.goto('/course/#'+id);
    const lab = action === 'input' ? page.locator('.practice').first() : page.locator('.practice').filter({ has: page.getByRole('button', { name: action, exact: true }) });
    if (action === 'input') await lab.getByRole('textbox').fill('b');
    else await lab.getByRole('button',{name:action}).click();
    await expect(lab).toContainText(result);
  }
  for (const id of ['vectors','networks','tokenizers','transformers','inference','embeddings','cosine','vector-search','rag','quantization','lora','local']) {
    await page.goto('/course/#'+id);
    const lab = page.locator('.practice').filter({has: id === 'embeddings' ? page.getByRole('button',{name:'Where can I download invoices?'}) : id === 'tokenizers' ? page.getByRole('textbox') : page.getByRole('slider')}).first();
    await expect(lab).toBeVisible();
    const before = await lab.innerText();
    if (id === 'tokenizers') await lab.getByRole('textbox').fill('AI');
    else if (id === 'embeddings') await lab.getByRole('button',{name:'Where can I download invoices?'}).click();
    else await lab.getByRole('slider').first().press('End');
    await expect.poll(()=>lab.innerText()).not.toEqual(before);
  }
});

test('shared corpus produces consistent results through embedding, cosine, search and RAG', async ({page}) => {
  for (const id of ['embeddings','cosine','vector-search','rag','evaluation','capstone']) {
    await page.goto('/course/#'+id);
    const lab=page.locator('section[aria-label^="Shared project:"]');
    await expect(lab).toContainText('reset');
    await expect(lab).toContainText('0.9971');
    await expect(lab).toContainText('0.5369');
    await expect(lab).toContainText('0.3162');
    await lab.getByRole('button',{name:'Where can I download invoices?'}).click();
    await expect(lab).toContainText('expected source for selected question: invoice');
  }
  await page.goto('/course/#rag');
  await page.getByRole('button',{name:"What is tomorrow's weather?"}).click();
  await expect(page.locator('section[aria-label="Shared project: rag"]')).toContainText('Insufficient evidence.');
});
