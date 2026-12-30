// 品牌卡片验收截图，输出到 audit/screenshots。用法：先启动 npm run preview，再运行 node scripts/card-shots.mjs
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4417', out = 'audit/screenshots';
let browser; for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ channel }); break; } catch {} }
const open = async (w, h, u) => { const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); await p.goto(base + u, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: '.masthead{position:static!important}' }); return p; };
const card = (p, s) => p.locator(`.card[data-brand="${s}"]`);
await Promise.all([
  (async () => {
    const p = await open(1440, 1000, '/airports/');
    for (const s of ['lingdongyun', 'flycat', 'tiziyun']) await card(p, s).screenshot({ path: `${out}/card-desktop-${s}.png` });
    await card(p, 'lingdongyun').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/library-desktop-1440.png` });
    await card(p, 'lingdongyun').locator('summary').click(); await card(p, 'lingdongyun').locator('.shot-link img').scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
    await p.locator('.cards').evaluate((e) => (e.style.paddingBottom = '0')); await card(p, 'lingdongyun').screenshot({ path: `${out}/card-desktop-expanded.png` });
  })(),
  (async () => {
    const p = await open(390, 844, '/airports/'); await card(p, 'lingdongyun').screenshot({ path: `${out}/card-mobile-lingdongyun.png` });
    await card(p, 'onlyrabbit').locator('summary').click(); await card(p, 'onlyrabbit').screenshot({ path: `${out}/card-mobile-expanded-onlyrabbit.png` });
  })(),
  (async () => { const p = await open(1440, 1000, '/'); await p.locator('.picks').screenshot({ path: `${out}/home-picks-desktop.png` }); })(),
  (async () => { const p = await open(768, 1024, '/airports/'); await card(p, 'lingdongyun').scrollIntoViewIfNeeded(); await p.locator('.cards').evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 80)); await p.screenshot({ path: `${out}/library-tablet-768.png` }); })(),
]);
await browser.close(); console.log('截图完成');
