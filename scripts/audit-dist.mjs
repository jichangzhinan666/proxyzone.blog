// 构建产物审计：标题、描述、H1、canonical、结构化数据、站内链接、sitemap、robots、推广链接属性。
// 结果写入 docs/seo-audit.json；有错误时以非零状态退出。
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { brands } from './load-data.mjs';

const ORIGIN = 'https://proxyzone.blog';
const errors = [], warnings = [];
const err = (p, m) => errors.push(`${p} ${m}`), warn = (p, m) => warnings.push(`${p} ${m}`);
const expected = {
  '/': ['代理专区 ProxyZone｜网络代理资讯、机场推荐与年度观察', '网络代理资讯、机场推荐与年度观察'],
  '/airports/': ['2027 机场推荐与品牌资料库｜代理专区', '机场推荐与品牌资料库'],
  '/proxy/': ['网络代理是什么？原理、类型与使用边界｜代理专区', '网络代理是什么？'],
  '/proxy-tools/': ['代理工具指南：按系统、协议与用途选择｜代理专区', '代理工具指南'],
  '/vpn/': ['VPN 推荐与选购指南：功能、隐私与价格｜代理专区', 'VPN 推荐与选购指南'],
  '/clash-airports/': ['Clash 机场推荐与订阅兼容性指南｜代理专区', 'Clash 机场与订阅选购'],
  '/free-nodes/': ['免费节点指南：来源判断、风险与使用边界｜代理专区', '免费节点：先辨别来源和风险'],
  '/ladder/': ['梯子推荐与网络连接工具选购指南｜代理专区', '梯子推荐与选购指南'],
  '/nodes/': ['机场节点是什么？线路、延迟和稳定性解析｜代理专区', '机场节点与线路知识'],
  '/chronicle/': ['网络代理年度观察与事件档案｜代理专区', '网络代理年度观察'],
  '/news/': ['网络代理资讯与技术动态｜代理专区', '网络代理资讯'],
  '/compare/': ['代理品牌与套餐对比｜代理专区', '代理品牌对比'],
  '/guides/': ['网络代理知识百科与使用指南｜代理专区', '网络代理知识百科'],
  '/methodology/': ['品牌资料、测试与编辑推荐方法｜代理专区', '资料与评估方法'],
  '/about/': ['关于代理专区 ProxyZone', '关于代理专区'],
  '/author/': ['作者编辑：啊旺，网络代理顾问｜代理专区', '作者编辑：啊旺'],
  '/disclosure/': ['编辑推荐与推广关系声明｜代理专区', '推广关系与编辑透明度'],
  '/changelog/': ['资料更新记录｜代理专区', '资料更新记录'],
  ...Object.fromEntries(brands.map((b) => [`/airports/${b.slug}/`, [`${b.displayName}资料档案：套餐、客户端与更新时间｜代理专区`, `${b.displayName}服务资料档案`]])),
};

const text = (s) => s.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const files = readdirSync('dist', { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.html'));
const pages = files.map((f) => {
  const html = readFileSync(path.join('dist', f), 'utf8');
  const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]);
  const meta = (k, v) => attr(metas.find((m) => attr(m, k) === v) ?? '', 'content');
  return {
    url: f === '404.html' ? '/404.html' : `/${f.replace(/index\.html$/, '')}`, html, bytes: html.length,
    title: text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''), desc: (meta('name', 'description') ?? '').replace(/&amp;/g, '&'),
    robots: meta('name', 'robots') ?? '', og: meta('property', 'og:image'), ogUrl: meta('property', 'og:url'),
    canonical: attr(html.match(/<link rel="canonical"[^>]*>/)?.[0] ?? '', 'href'),
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1])),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
    main: text(html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? ''),
    anchors: [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]),
  };
});
const byUrl = new Map(pages.map((p) => [p.url, p]));
const indexable = pages.filter((p) => !p.robots.includes('noindex'));

for (const key of ['title', 'desc']) {
  const seen = new Map();
  for (const p of indexable) { if (seen.has(p[key])) err(p.url, `${key} 与 ${seen.get(p[key])} 重复`); seen.set(p[key], p.url); }
}
for (const [u, [t, h]] of Object.entries(expected)) {
  const p = byUrl.get(u);
  if (!p) { err(u, '页面缺失'); continue; }
  if (p.title !== t) err(u, `title 不符：${p.title}`);
  if (p.h1[0] !== h) err(u, `H1 不符：${p.h1[0]}`);
}
let internal = 0;
const inbound = new Map();
for (const p of pages) {
  if (p.h1.length !== 1) err(p.url, `H1 数量为 ${p.h1.length}`);
  if (!p.title || !p.desc) err(p.url, '缺少 title 或 description');
  if (p.desc.length < 45 || p.desc.length > 130) warn(p.url, `description 长度 ${p.desc.length}`);
  if (!p.robots.includes('noindex') && p.canonical !== ORIGIN + p.url) err(p.url, `canonical 错误：${p.canonical}`);
  if (!p.og || !existsSync(`dist${new URL(p.og).pathname}`)) err(p.url, 'OG 图片缺失');
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      for (const n of j['@graph']) if (/Review|AggregateRating|Product|FAQPage/.test(JSON.stringify(n))) err(p.url, '出现不允许的结构化数据类型');
      const crumbs = j['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
      if (p.url !== '/' && !crumbs) err(p.url, '缺少 BreadcrumbList');
    } catch (e) { err(p.url, `JSON-LD 无法解析：${e.message}`); }
  }
  if (p.url !== '/' && p.url !== '/404.html' && !p.html.includes('BreadcrumbList')) err(p.url, '缺少面包屑结构化数据');
  let last = 0;
  for (const m of p.html.matchAll(/<h([1-6])\b/g)) { const l = +m[1]; if (l > last + 1 && last) warn(p.url, `标题层级从 h${last} 跳到 h${l}`); last = l; }
  for (const m of p.html.matchAll(/<img\b[^>]*>/g)) if (!attr(m[0], 'width') || !attr(m[0], 'height') || attr(m[0], 'alt') === undefined) err(p.url, `图片缺少尺寸或 alt：${m[0].slice(0, 80)}`);
  for (const a of p.anchors) {
    const href = attr(a, 'href');
    if (href === undefined) continue;
    if (/^(https?:|mailto:)/.test(href)) {
      const h = href.replace(/&amp;/g, '&').replace(/&#38;/g, '&');
      if (brands.some((b) => b.affiliateUrl === h) && !/rel="[^"]*sponsored[^"]*nofollow|rel="[^"]*nofollow[^"]*sponsored/.test(a)) err(p.url, `推广链接缺少 rel：${h}`);
      continue;
    }
    const u = new URL(href.replace(/&amp;/g, '&'), ORIGIN + p.url);
    internal++;
    if (/\.\w+$/.test(u.pathname)) { if (!existsSync(`dist${u.pathname}`)) err(p.url, `站内文件不存在：${href}`); continue; }
    if (!u.pathname.endsWith('/')) err(p.url, `站内链接缺少末尾斜杠：${href}`);
    const target = byUrl.get(u.pathname);
    if (!target) { err(p.url, `站内链接失效：${href}`); continue; }
    if (u.hash && !target.ids.has(decodeURIComponent(u.hash.slice(1)))) err(p.url, `锚点不存在：${href}`);
    if (u.pathname !== p.url) inbound.set(u.pathname, (inbound.get(u.pathname) ?? 0) + 1);
  }
  for (const b of ['待补充内容', 'lorem', 'TODO', 'undefined', 'NaN', '[object Object]', 'null']) if (p.main.includes(b)) err(p.url, `正文出现 ${b}`);
  if (/AI 提示词|作为一个 ?AI|以下是为您/.test(p.main)) err(p.url, '正文出现生成痕迹');
}
for (const p of indexable) if (p.url !== '/' && !inbound.get(p.url)) err(p.url, '孤立页面，没有站内入链');

const sm = readFileSync('dist/sitemap.xml', 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1].replace(ORIGIN, ''), m[2]]);
const today = new Date().toISOString().slice(0, 10);
for (const [u, d] of locs) { if (!indexable.some((p) => p.url === u)) err(u, 'sitemap 中的 URL 不可索引或不存在'); if (d > today) err(u, `lastmod 是未来日期 ${d}`); }
for (const p of indexable) if (!locs.some(([u]) => u === p.url)) err(p.url, '不在 sitemap 中');
if (!readFileSync('dist/robots.txt', 'utf8').includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) err('/robots.txt', '缺少 Sitemap');
for (const f of ['fonts/pz-serif.woff2', '_headers', '404.html', 'search-index.json']) if (!existsSync(`dist/${f}`)) err(f, '文件缺失');

// 近似度：正文两两比较，防止同质页面
const grams = (s) => { const t = s.replace(/[\s\d]/g, ''), g = new Set(); for (let i = 0; i < t.length - 7; i += 1) g.add(t.slice(i, i + 8)); return g; };
const sets = indexable.map((p) => ({ u: p.url, g: grams(p.main) }));
const similar = [];
for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
  const [a, b] = sets[i].g.size < sets[j].g.size ? [sets[i], sets[j]] : [sets[j], sets[i]];
  let n = 0; for (const x of a.g) if (b.g.has(x)) n++;
  similar.push([+(n / a.g.size).toFixed(3), sets[i].u, sets[j].u]);
}
similar.sort((a, b) => b[0] - a[0]);
const isBrand = (u) => /^\/airports\/.+/.test(u);
const nonBrand = similar.filter(([, a, b]) => !(isBrand(a) && isBrand(b)));

const report = {
  generatedAt: new Date().toISOString(), pages: pages.length, indexable: indexable.length, sitemapUrls: locs.length, internalLinks: internal,
  errors, warnings, topSimilarBrandPages: similar.filter(([, a, b]) => isBrand(a) && isBrand(b)).slice(0, 5), topSimilarOther: nonBrand.slice(0, 5),
  routes: indexable.map((p) => ({ url: p.url, title: p.title, h1: p.h1[0], descLength: p.desc.length, chars: p.main.replace(/\s/g, '').length, htmlKB: +(statSync(path.join('dist', p.url, 'index.html')).size / 1024).toFixed(1), inbound: inbound.get(p.url) ?? 0 })),
};
mkdirSync('docs', { recursive: true });
writeFileSync('docs/seo-audit.json', JSON.stringify(report, null, 2));
console.log(`页面审计：${pages.length} 页，可索引 ${indexable.length}，sitemap ${locs.length}，站内链接 ${internal}，错误 ${errors.length}，提醒 ${warnings.length}`);
for (const w of warnings.slice(0, 20)) console.log(`  提醒 ${w}`);
if (errors.length) { console.error(errors.slice(0, 60).map((e) => `  错误 ${e}`).join('\n')); process.exit(1); }
