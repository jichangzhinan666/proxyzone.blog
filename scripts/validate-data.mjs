// 构建前校验：品牌数据、编辑内容与资料原文、事件字段、测试记录是否一致。
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { brands as ordered } from './load-data.mjs';
import { editorial, events, measurements, categories, tools, vpns } from './load-data.mjs';

const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const brands = ordered;
const md = readFileSync('data/source/brands-2026-12-23.md', 'utf8').replace(/,(?=\d{3})/g, '');
const today = new Date().toISOString().slice(0, 10);

// 品牌
const slugs = brands.map((b) => b.slug);
check(new Set(slugs).size === slugs.length, '品牌 slug 重复');
for (const b of brands) {
  const e = editorial[b.slug];
  check(e, `${b.displayName} 缺少编辑内容`);
  check(/^https:\/\//.test(b.affiliateUrl ?? ''), `${b.displayName} 推广链接无效`);
  check(md.includes(b.affiliateUrl), `${b.displayName} 推广链接不在资料原文中`);
  check(/^\d{4}-\d\d-\d\d$/.test(b.evidence.checkedAt) && b.evidence.checkedAt <= today, `${b.displayName} 核实日期异常`);
  check(b.plans.length > 0, `${b.displayName} 没有套餐`);
  for (const p of b.plans) for (const x of p.prices) check(md.includes(`¥${x.amount}`) || md.includes(String(x.amount)), `${b.displayName} ${p.name} 的 ${x.amount} 不在原文中`);
  check(!e || e.notFit.length >= 1, `${b.displayName} 缺少不适合说明`);
}
for (const s of Object.keys(editorial)) check(slugs.includes(s), `editorial 有未知品牌 ${s}`);
const picks = brands.filter((b) => editorial[b.slug]?.pick).sort((a, z) => editorial[a.slug].pick.order - editorial[z.slug].pick.order).map((b) => b.displayName).join();
check(picks === '灵动云,暮光加速,微风网络', `编辑精选顺序错误：${picks}`);
// 站长 2026-12-29 确认：全部品牌均为推广合作。关系变化时，同步修改声明页等文字与此处
check(brands.every((b) => editorial[b.slug]?.relation === 'affiliate'), '存在非「推广合作」的品牌，但声明页写的是全部为推广合作');

// 夸大用语
const banned = /全网最|第一名|最稳定|最快的机场|绝对安全|永不掉线|100%/;
for (const [s, e] of Object.entries(editorial)) { const t = JSON.stringify(e); check(!banned.test(t), `${s} 编辑内容含夸大用语：${t.match(banned)?.[0]}`); }

// 卡片概况：长度、数字出处、重复度
const { profiles } = await import('./load-data.mjs');
const grams = new Map();
for (const b of brands) {
  const p = profiles[b.slug]; check(p, `${b.displayName} 缺少卡片概况`); if (!p) continue;
  check(p.summary.length >= 80 && p.summary.length <= 170, `${b.displayName} 概况 ${p.summary.length} 字`);
  check(p.needs.length >= 2 && p.needs.length <= 4 && p.observations.length >= 1 && p.observations.length <= 2 && p.checks.length >= 1 && p.checks.length <= 2, `${b.displayName} 卡片条目数量不符`);
  const t = JSON.stringify(p); check(!banned.test(t), `${b.displayName} 概况含夸大用语`);
  const amounts = new Set(b.plans.flatMap((x) => x.prices.map((y) => y.amount)));
  // 「约 ¥」为折算值；「以内」「多付」「起步」是预算或差额描述
  for (const m of t.matchAll(/(约 |正好 |多付 |预算 )?¥([\d.]+)/g)) check(m[1] || amounts.has(+m[2]), `${b.displayName} 概况中的 ¥${m[2]} 不在套餐价格里`);
  for (let i = 0; i + 20 <= p.summary.length; i++) { const g = p.summary.slice(i, i + 20); const o = grams.get(g); check(!o || o === b.slug, `${b.displayName} 与 ${o} 的概况重复：${g}`); grams.set(g, b.slug); }
}

// 事件
const news = readdirSync('src/content/news').map((f) => f.replace('.md', ''));
const guides = readdirSync('src/content/guides').map((f) => f.replace('.md', ''));
check(new Set(events.map((e) => e.id)).size === events.length, '事件 id 重复');
for (const e of events) {
  check(e.precision === 'day' ? /^\d{4}-\d\d-\d\d$/.test(e.eventDate) : /^\d{4}-\d\d$/.test(e.eventDate), `${e.id} 日期与精度不符`);
  check(e.eventDate <= today, `${e.id} 是未来日期`);
  check(e.sourceUrl && e.sourceName && e.factSummary && e.reviewedAt, `${e.id} 缺少来源字段`);
  check(e.category in categories, `${e.id} 类别未知`);
  check(!e.newsSlug || news.includes(e.newsSlug), `${e.id} 指向不存在的资讯`);
  for (const g of e.guideSlugs ?? []) check(guides.includes(g), `${e.id} 指向不存在的指南 ${g}`);
}

// 测试记录
for (const [s, m] of Object.entries(measurements)) {
  check(slugs.includes(s), `测试记录品牌未知 ${s}`);
  check(existsSync(`public${m.image}`), `${s} 缺少截图 ${m.image}`);
  check(m.caveats.length > 0, `${s} 测试记录缺少局限说明`);
  if (m.kind === 'latency') for (const r of m.rows) check(r.avg === null ? r.ok === 0 : r.min <= r.avg && r.avg <= r.max && r.ok <= r.total, `${s} ${r.region} 延迟数据矛盾`);
  if (m.kind === 'speed') for (const r of m.rows) check(r.avgMin <= r.avgMax && r.rttMin <= r.rttMax && r.ok <= r.total, `${s} ${r.region} 测速数据矛盾`);
}
for (const t of [...tools, ...vpns]) check(/^https:\/\//.test(t.url), `${t.name} 链接无效`);

if (errors.length) { console.error(`数据校验失败，${errors.length} 项：\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`数据校验通过：${brands.length} 家品牌，${brands.reduce((n, b) => n + b.plans.length, 0)} 个套餐，${events.length} 条事件，${Object.keys(measurements).length} 份测试记录。`);
