// 浏览器测试：npm run test:browser            运行全部
//            npm run test:browser -- layout   只运行一组（layout / a11y / interact / perf / shots）
// 直接测试 dist/，使用本机 Chrome 或 Edge；结果写入 docs/browser-test.json，截图写入 docs/screenshots/。
import http from 'node:http';
import { readFileSync, existsSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const only = process.argv.slice(2);
const want = (g) => !only.length || only.includes(g);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml', '.json': 'application/json', '.txt': 'text/plain' };
const csp = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)[1];
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join('dist', p);
  if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html');
  const ok = existsSync(f);
  if (!ok) f = 'dist/404.html';
  const ext = path.extname(f), body = readFileSync(f), zip = /html|js|css|svg|xml|json|txt/.test(ext);
  res.writeHead(ok ? 200 : 404, { 'content-type': mime[ext] ?? 'application/octet-stream', 'content-security-policy': csp, ...(zip && { 'content-encoding': 'gzip' }) });
  res.end(zip ? gzipSync(body) : body);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
for (const channel of ['chrome', 'msedge']) { try { browser = await chromium.launch({ channel }); break; } catch {} }
if (!browser) throw new Error('没有找到 Chrome 或 Edge');

const urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/proxyzone\.blog([^<]+)</g)].map((m) => m[1]).concat('/search/');
const results = [];
const log = (group, name, pass, detail = '') => { results.push({ group, name, pass, detail }); if (!pass) console.log(`  失败 [${group}] ${name} ${detail}`); };
const pool = async (items, n, fn) => { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { for (let x; (x = q.shift()) !== undefined; ) await fn(x); })); };
const sizes = { 375: 812, 390: 844, 768: 1024, 1280: 800, 1440: 900 };
const extra = {};

async function layout() {
  // 每页加载一次，再切换到各视口测量，省去重复加载
  const bad = Object.fromEntries(Object.keys(sizes).map((w) => [w, 0]));
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await pool(urls, 5, async (u) => {
    const page = await ctx.newPage(); const errs = [];
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(base + u, { waitUntil: 'load' });
    for (const [w, height] of Object.entries(sizes)) {
      await page.setViewportSize({ width: +w, height });
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')].filter((e) => { if (e.closest('.scroll, .prose table, .years, .hero-plate, .vh, svg')) return false; const b = e.getBoundingClientRect(); return b.width && b.right > vw + 1; }).slice(0, 3).map((e) => `${e.tagName}.${e.className}`);
        return { over: document.documentElement.scrollWidth - vw, wide };
      });
      if (r.over > 1 || errs.length || r.wide.length) { bad[w]++; log('layout', `${u} @${w}`, false, `溢出 ${r.over}px ${r.wide.join(' ')} ${errs.join(' | ')}`); errs.length = 0; }
    }
    await page.close();
  });
  for (const w of Object.keys(sizes)) log('layout', `${urls.length} 页 @${w}px 无横向溢出、无控制台错误`, bad[w] === 0, bad[w] ? `${bad[w]} 页有问题` : '');
}
async function a11y() {
  const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  const list = ['/', '/airports/', '/airports/lingdongyun/', '/airports/breezenet/', '/compare/', '/chronicle/', '/chronicle/2026/', '/proxy/', '/proxy-tools/', '/vpn/', '/guides/', '/guides/how-proxy-requests-work/', '/news/', '/news/rfc-9849-ech/', '/search/?q=IEPL', '/disclosure/', '/author/'];
  await pool([375, 1440].flatMap((w) => list.map((u) => [u, w])), 4, async ([u, w]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, bypassCSP: true, reducedMotion: 'reduce' });
    const page = await ctx.newPage(); await page.goto(base + u, { waitUntil: 'networkidle' });
    await page.addScriptTag({ content: axe });
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}×${x.nodes.length}：${x.nodes[0].target} ${x.nodes[0].any[0]?.message ?? ''}`));
    log('a11y', `axe ${u} @${w}`, v.length === 0, v.join(' ‖ '));
    await ctx.close();
  });
}

async function interact() {
  const open = async (u, opt = {}) => { const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }); const page = await ctx.newPage(); await page.goto(base + u, { waitUntil: 'load' }); return page; };
  // 同时最多 4 项，避免机器繁忙时页面加载超时
  let free = 4; const queue = [];
  const slot = () => (free > 0 ? (free--, Promise.resolve()) : new Promise((r) => queue.push(r)));
  const release = () => (queue.length ? queue.shift()() : free++);
  const step = async (name, fn) => { await slot(); try { const d = await fn(); log('interact', name, d !== false && !String(d ?? '').startsWith('!'), d === false ? '' : d ?? ''); } catch (e) { log('interact', name, false, e.message.split('\n')[0]); } finally { release(); } };
  const cards = (p) => p.locator('.cards .card:visible');
  await Promise.all([
    step('移动菜单：展开、Esc 关闭并还原焦点', async () => {
      const p = await open('/', { viewport: { width: 375, height: 812 } });
      const b = p.locator('.menu-btn'); if (await p.locator('.nav').isVisible()) return '!默认已展开';
      await b.click(); if (!(await p.locator('.nav a').first().isVisible()) || (await b.getAttribute('aria-expanded')) !== 'true') return '!未展开';
      await p.keyboard.press('Escape'); if (await p.locator('.nav').isVisible()) return '!未关闭';
      return p.evaluate(() => document.activeElement.classList.contains('menu-btn'));
    }),
    step('键盘：首个 Tab 为跳转链接，可到达正文', async () => {
      const p = await open('/'); await p.keyboard.press('Tab');
      if (!(await p.evaluate(() => document.activeElement.classList.contains('skip')))) return '!首个焦点不是跳转链接';
      const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); await p.keyboard.press('Enter');
      return (await p.evaluate(() => document.activeElement.id)) === 'main' && outline !== 'none';
    }),
    step('品牌库：默认 20 家，前三为编辑精选', async () => {
      const p = await open('/airports/'); const n = await cards(p).count(); const names = await p.locator('.cards .card h3').evaluateAll((e) => e.slice(0, 3).map((x) => x.textContent.trim()));
      return n === 20 && names.join() === '灵动云,暮光加速,微风网络' ? `${n} 家` : `!${n} ${names}`;
    }),
    step('品牌库：搜索、平台筛选、URL 同步与恢复', async () => {
      const p = await open('/airports/'); await p.locator('.filters input[type=search]').fill('Trojan'); await p.waitForTimeout(300);
      const a = await cards(p).count(); const q = new URL(p.url()).searchParams.get('q'); await p.reload(); await p.waitForTimeout(200); const b = await cards(p).count();
      return a > 0 && a < 20 && a === b && q === 'Trojan' ? `Trojan ${a} 家` : `!${a}/${b}/${q}`;
    }),
    step('品牌库：按价格排序不置顶精选', async () => {
      const p = await open('/airports/?sort=price'); await p.waitForTimeout(200);
      const v = await p.locator('.cards .card:visible .price').evaluateAll((e) => e.map((x) => parseFloat(x.textContent.replace(/[^\d.]*([\d.]+)[\s\S]*/, '$1'))));
      return v.length === 20 && v.every((x, i) => !i || v[i - 1] <= x) ? `¥${v[0]} 到 ¥${v.at(-1)}` : `!${v}`;
    }),
    step('品牌库：空结果提示与重置', async () => {
      const p = await open('/airports/?q=不存在的品牌xyz'); await p.waitForTimeout(200);
      if ((await cards(p).count()) !== 0 || !(await p.locator('.empty').isVisible())) return '!没有空态';
      await p.locator('.empty button').click(); await p.waitForTimeout(200); return (await cards(p).count()) === 20;
    }),
    step('品牌库：选择两家后进入对比', async () => {
      const p = await open('/airports/'); await p.locator('.pickbox input').nth(3).check(); await p.locator('.pickbox input').nth(4).check();
      await p.locator('.tray a').click(); await p.waitForURL(/compare/); const n = await p.locator('.cmp thead [data-col]:visible').count(); return n === 2 ? p.url().split('?')[1] : `!${n} 列`;
    }),
    step('卡片：20 家均有概况、两种价格、规格、条件、来源', async () => {
      const p = await open('/airports/', { javaScriptEnabled: false }); 
      const bad = await p.locator('.cards .card').evaluateAll((e) => e.filter((c) => !(c.querySelector('.sum')?.textContent.length >= 80 && c.querySelector('.price') && c.querySelector('.price-y') && c.querySelectorAll('dl.spec:not(.one) > div').length === 8 && c.querySelectorAll('.judge li').length >= 4 && c.querySelectorAll('.plans li').length > 0 && c.querySelector('.act a[rel="sponsored nofollow noopener"]') && c.querySelectorAll('.more section').length === 3)).map((c) => c.dataset.name));
      const sums = await p.locator('.cards .card .sum').evaluateAll((e) => new Set(e.map((x) => x.textContent)).size); return !bad.length && sums === 20 ? '禁用脚本时内容齐全' : `!${bad} ${sums}`;
    }),
    step('卡片：键盘展开与收起，其他卡片不移位', async () => {
      const p = await open('/airports/'); const c = p.locator('.cards .card'); const box = () => c.evaluateAll((e) => e.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.height), Math.round(x.querySelector('.act').getBoundingClientRect().top - r.top)]; }));
      const a = await box(); const s = c.nth(0).locator('summary'); await s.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      const o = await box(); const open1 = await c.nth(0).locator('details').evaluate((d) => d.open), n = await p.locator('.cards details[open]').count(), label = await s.innerText();
      await p.keyboard.press('Enter'); await p.waitForTimeout(300); const z = await box();
      const still = a.every(([h, t], i) => i === 0 || (Math.abs(o[i][0] - h) <= 1 && Math.abs(o[i][1] - t) <= 1)); const back = a.every(([h], i) => Math.abs(z[i][0] - h) <= 1);
      return open1 && n === 1 && label.includes('收起') && o[0][0] > a[0][0] + 200 && still && back ? `${a[0][0]}→${o[0][0]}px` : `!${[open1, n, label, still, back, a[0], o[0], a[1], o[1]]}`;
    }),
    step('卡片：测试图展开后才加载', async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const got = []; p.on('request', (r) => r.url().includes('/measurements/') && got.push(r.url())); await p.goto(base + '/airports/', { waitUntil: 'networkidle' });
      const before = got.length; await p.locator('.cards .card summary').first().click(); await p.locator('.cards .card .shot-link img').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(600); const w = await p.locator('.cards .card .shot-link img').first().evaluate((i) => i.naturalWidth); return before === 0 && w > 0 ? true : `!${before} ${w}`;
    }),
    step('首页精选：加入对比带入品牌库，可清空', async () => {
      const p = await open('/'); const n = await p.locator('.picks .card h3').allTextContents(); await p.locator('.picks .cmp-link').nth(1).click(); await p.waitForURL(/airports/); await p.waitForTimeout(200);
      const t = await p.locator('[data-tray-text]').textContent(); await p.locator('[data-tray-clear]').click(); const left = await p.locator('[data-cmp]:checked').count(); const vis = await p.locator('.tray').isVisible();
      return n.map((x) => x.trim()).join() === '灵动云,暮光加速,微风网络' && t.includes('暮光加速') && !left && !vis ? t : `!${n} ${t} ${left} ${vis}`;
    }),
    step('首页筛选表单带参数进入品牌库', async () => {
      const p = await open('/'); await p.locator('form.filters select[name=price]').selectOption('20'); await p.locator('form.filters button').click(); await p.waitForURL(/airports/); await p.waitForTimeout(300);
      const n = await cards(p).count(); return n > 0 && n < 20 ? `¥20 及以下 ${n} 家` : `!${n}`;
    }),
    step('对比：默认三家、上限四家、下限两家、可分享', async () => {
      const p = await open('/compare/'); const vis = () => p.locator('.cmp thead [data-col]:visible').count(); const a = await vis();
      await p.locator('.chips .chip input:not(:checked)').first().check({ force: true }); const b = await vis(); const locked = await p.locator('.chips input:not(:checked):not([disabled])').count();
      const url = p.url(); await p.goto(url); const c = await vis();
      for (let i = 0; i < 2; i++) await p.locator('.chips input:checked').first().uncheck({ force: true });
      const d = await vis(); const dis = await p.locator('.chips input:checked[disabled]').count();
      return a === 3 && b === 4 && locked === 0 && c === 4 && d === 2 && dis === 2 ? '3→4→2' : `!${[a, b, locked, c, d, dis]}`;
    }),
    step('对比：移动端首列固定、表格可横向滚动', async () => {
      const p = await open('/compare/', { viewport: { width: 390, height: 844 } }); const s = p.locator('.scroll');
      await s.evaluate((e) => (e.scrollLeft = 200)); await p.waitForTimeout(100);
      const r = await p.evaluate(() => { const s = document.querySelector('.scroll'), t = s.querySelector('tbody th'); return [s.scrollLeft, Math.round(t.getBoundingClientRect().left - s.getBoundingClientRect().left)]; });
      return r[0] >= 150 && r[1] <= 2 ? `滚动 ${r[0]}px 首列偏移 ${r[1]}px` : `!${r}`;
    }),
    step('时间轴：类别筛选隐藏空年份并更新计数', async () => {
      const p = await open('/chronicle/'); const all = await p.locator('.ev').count(); await p.locator('input[type=radio][value=security]').check({ force: true });
      const n = await p.locator('.ev:visible').count(); const cats = await p.locator('.ev:visible').evaluateAll((e) => e.every((x) => x.dataset.cat === 'security')); const y = await p.locator('section.year:visible').count(), l = await p.locator('.years a:visible').count();
      await p.locator('input[type=radio][value=""]').check({ force: true }); return cats && n > 0 && n < all && y === l && (await p.locator('.ev:visible').count()) === all ? `${all}→${n}，年份 ${y}` : `!${[all, n, cats, y, l]}`;
    }),
    step('时间轴：滚动联动年份、普通锚点可定位', async () => {
      const p = await open('/chronicle/'); await p.locator('.years a[data-year="2023"]').click(); await p.waitForFunction(() => document.querySelector('.years a[aria-current]')?.dataset.year === '2023' && document.getElementById('y-2023').getBoundingClientRect().top < 320, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(200);
      const cur = await p.locator('.years a[aria-current]').getAttribute('data-year'); const top = await p.locator('#y-2023').evaluate((e) => e.getBoundingClientRect().top); return cur === '2023' && top >= 60 && top < 320 && p.url().endsWith('#y-2023') ? `标题距顶 ${Math.round(top)}px` : `!${cur} ${top}`;
    }),
    step('减少动态：内容立即可见，无过渡', async () => {
      const p = await open('/', { reducedMotion: 'reduce' }); return p.evaluate(() => [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1' && getComputedStyle(e).transitionDuration.split(',').every((d) => parseFloat(d) === 0)) && getComputedStyle(document.documentElement).scrollBehavior === 'auto');
    }),
    step('禁用脚本：核心内容与导航仍可用', async () => {
      const p = await open('/airports/', { javaScriptEnabled: false, viewport: { width: 390, height: 844 } }); const n = await p.locator('.cards .card:visible').count(); const nav = await p.locator('.nav a').first().isVisible();
      await p.goto(base + '/chronicle/'); const ev = await p.locator('.ev').first().evaluate((e) => getComputedStyle(e).opacity); return n === 20 && nav && ev === '1' ? true : `!${n} ${nav} ${ev}`;
    }),
    step('站内搜索：有结果、空结果提示、不产生外部请求', async () => {
      const ctx = await browser.newContext(); const p = await ctx.newPage(); const ext = []; p.on('request', (r) => !r.url().startsWith(base) && ext.push(r.url()));
      await p.goto(`${base}/search/?q=IEPL`); await p.waitForSelector('#results .story'); const n = await p.locator('#results .story').count();
      await p.locator('#q').fill('zzzz不存在'); await p.waitForTimeout(500); const t = await p.locator('#status').textContent(); return n > 0 && t.includes('没有找到') && !ext.length ? `IEPL ${n} 条` : `!${n} ${t} ${ext}`;
    }),
    step('未知地址返回 404 状态', async () => { const ctx = await browser.newContext(); const p = await ctx.newPage(); const r = await p.goto(`${base}/no-such-page/`); return r.status() === 404 && (await p.locator('h1').textContent()).includes('没有找到'); }),
    step('品牌页：推广链接属性与 FAQ 键盘展开', async () => {
      const p = await open('/airports/lingdongyun/'); const a = p.locator('.panel a.btn'); const rel = await a.getAttribute('rel'), tg = await a.getAttribute('target'), tx = await a.textContent();
      const s = p.locator('.faq summary').first(); const was = await p.locator('.faq details').first().evaluate((d) => d.open); await s.focus(); await p.keyboard.press('Enter'); const now = await p.locator('.faq details').first().evaluate((d) => d.open);
      return /sponsored/.test(rel) && /nofollow/.test(rel) && /noopener/.test(rel) && tg === '_blank' && tx.includes('推广链接') && was !== now ? true : `!${rel} ${tg} ${tx} ${was}→${now}`;
    }),
    step('移动端可点击目标不小于 24px', async () => {
      const p = await open('/airports/', { viewport: { width: 390, height: 844 } });
      const v = await p.evaluate(() => [...document.querySelectorAll('button, .btn, select, input:not([type=hidden]), .pickbox, .nav a')].filter((e) => e.offsetParent).map((e) => [e.className || e.tagName, Math.round(e.getBoundingClientRect().height)]).filter(([, h]) => h < 24 && h > 0)); const real = v.filter(([c]) => c !== 'INPUT'); return real.length ? `!${JSON.stringify(real.slice(0, 5))}` : true;
    }),
  ]);
}

async function perf() {
  extra.perf = [];
  // 逐页运行，避免互相争抢 CPU；移动端 4 倍降速、1.6 Mbps、150 ms RTT
  for (const u of ['/', '/airports/', '/airports/lingdongyun/', '/chronicle/', '/proxy/', '/compare/']) {
    const runs = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      let bytes = 0; cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
      await page.addInitScript(() => {
        window.__v = { lcp: 0, cls: 0, inp: 0, el: '' };
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__v.lcp = e.startTime; window.__v.el = e.element?.tagName + '.' + (e.element?.className || ''); })).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__v.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.interactionId) window.__v.inp = Math.max(window.__v.inp, e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: true });
      });
      await page.goto(base + u, { waitUntil: 'load' }); await page.waitForTimeout(400);
      const load = await page.evaluate(() => ({ ...window.__v }));
      await page.locator('.menu-btn').tap(); await page.waitForTimeout(150); await page.locator('.menu-btn').tap(); await page.waitForTimeout(150);
      const chip = page.locator('main .chip input:not(:checked):not([disabled])').first(); if (await chip.count()) { await chip.scrollIntoViewIfNeeded(); await chip.tap({ force: true }); await page.waitForTimeout(350); }
      const end = await page.evaluate(() => ({ ...window.__v })); runs.push({ lcp: load.lcp, el: load.el, cls: end.cls, inp: end.inp, kb: bytes / 1024 }); await ctx.close();
    }
    runs.sort((a, b) => a.lcp - b.lcp); const m = runs[1]; const r = { url: u, lcpMs: Math.round(m.lcp), lcpElement: m.el, cls: +Math.max(...runs.map((x) => x.cls)).toFixed(3), interactionMs: Math.max(...runs.map((x) => x.inp)), transferKB: Math.round(m.kb) };
    extra.perf.push(r); console.log(`  ${JSON.stringify(r)}`);
    log('perf', `${u} LCP ≤ 2500ms、CLS ≤ 0.1、交互 ≤ 200ms（实验室，移动端降速）`, r.lcpMs <= 2500 && r.cls <= 0.1 && r.interactionMs <= 200, JSON.stringify(r));
  }
}

async function shots() {
  mkdirSync('docs/screenshots', { recursive: true });
  const list = [
    ['home-desktop', '/', 1440, 900], ['home-mobile', '/', 390, 844], ['airports-desktop', '/airports/', 1440, 1100], ['airports-mobile', '/airports/', 390, 844],
    ['chronicle-desktop', '/chronicle/', 1440, 1000], ['chronicle-mobile', '/chronicle/', 390, 844], ['brand-desktop', '/airports/lingdongyun/', 1440, 1000], ['brand-mobile', '/airports/lingdongyun/', 390, 844],
    ['compare-desktop', '/compare/', 1440, 1000], ['compare-mobile', '/compare/', 390, 844], ['proxy-desktop', '/proxy/', 1440, 1000], ['guide-desktop', '/guides/how-proxy-requests-work/', 1440, 1000], ['home-full', '/', 1440, 900, true], ['home-mobile-full', '/', 390, 844, true], ['brand-full', '/airports/muguang/', 1440, 900, true], ['chronicle-2026', '/chronicle/2026/', 1440, 1000], ['proxy-tools-desktop', '/proxy-tools/', 1440, 1000],
  ];
  await pool(list, 3, async ([name, u, width, height, full]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await p.goto(base + u, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: !!full }); await ctx.close();
  });
  log('shots', `${list.length} 张截图`, true);
}

const groups = { layout, a11y, interact, shots };
for (const [k, f] of Object.entries(groups)) if (want(k)) await f();
if (want('perf')) await perf();
await browser.close(); server.close();
const out = 'docs/browser-test.json';
const old = only.length && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { results: [] };
const ran = new Set(results.map((r) => r.group));
const merged = [...old.results.filter((r) => !ran.has(r.group)), ...results];
writeFileSync(out, JSON.stringify({ testedAt: new Date().toISOString(), viewports: Object.keys(sizes), perf: extra.perf ?? old.perf, results: merged }, null, 2));
const fail = results.filter((r) => !r.pass).length;
console.log(`浏览器测试：${results.length} 项，通过 ${results.length - fail}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
