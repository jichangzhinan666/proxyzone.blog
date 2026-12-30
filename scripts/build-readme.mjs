// 生成 GitHub 首页的 README.md。价格、优惠码、推广链接都取自站内数据，不要手改 README。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { brands, editorial, profiles, events } from './load-data.mjs';
import { author } from '../src/data/author.ts';

const SITE = 'https://proxyzone.blog';
const link = (t, p) => `[${t}](${p.startsWith('/') ? SITE + p : p})`;
const yuan = (n) => `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`;
const refund = { yes: '写明可申请', ask: '需先问客服', no: '不支持' };
const cell = (s) => String(s).replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' ');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n');
const zhDate = (d) => { const [y, m, day] = d.split('-').map(Number); return day ? `${y} 年 ${m} 月 ${day} 日` : `${y} 年 ${m} 月`; };

// 与 src/lib/brands.ts 的口径一致：最低月付只看常规周期套餐，不含限时档
const cheapest = (b, period, kinds) => b.plans.filter((p) => kinds.includes(p.kind) && !p.limited)
  .flatMap((p) => p.prices.filter((x) => x.period === period).map((x) => ({ p, amount: x.amount }))).sort((a, z) => a.amount - z.amount)[0];
const price = (x) => (x ? `${yuan(x.amount)}，${x.p.trafficGB} GB${x.p.perMonth ? '/月' : ''}` : '未列出');
const list = brands.map((b) => ({ ...b, ed: editorial[b.slug] })).sort((a, b) => (a.ed.pick?.order ?? 9) - (b.ed.pick?.order ?? 9) || a.sourceOrder - b.sourceOrder);
const picks = list.filter((b) => b.ed.pick), others = list.filter((b) => !b.ed.pick);
const checked = [...new Set(list.map((b) => b.evidence.checkedAt))].sort();
const buy = (b, t = '前往购买') => `[${t}](${b.affiliateUrl})`;

const matter = (dir) => readdirSync(`src/content/${dir}`).filter((f) => f.endsWith('.md')).map((f) => {
  const head = readFileSync(`src/content/${dir}/${f}`, 'utf8').split(/^---\s*$/m)[1];
  const get = (k) => head.match(new RegExp(`^${k}:\\s*(.+?)\\s*$`, 'm'))?.[1].replace(/^(['"])(.*)\1$/, '$2');
  return { id: f.slice(0, -3), title: get('title'), description: get('description'), question: get('question'), eventDate: get('eventDate'), order: Number(get('order')) };
});
const news = matter('news').sort((a, b) => b.eventDate.localeCompare(a.eventDate));
const guides = matter('guides').sort((a, b) => a.order - b.order);
const recent = events.filter((e) => e.category !== 'brand' && !e.newsSlug).sort((a, b) => b.eventDate.localeCompare(a.eventDate)).slice(0, 4);

// 不用等宽字体：GitHub 上小写字母 l 会显示得像数字 1
const code = (c) => `**${c}**${/^l.\d+$/.test(c) ? '（首位是小写字母 L）' : ''}`;
const coupon = (b) => {
  const c = b.coupon;
  if (!c.code) return '资料中没有优惠码';
  return [`${code(c.code)}（${(c.discount ?? '').replace(/（.*）/, '')}）`, c.appliesTo && `适用于${c.appliesTo}`, c.excludes && `不适用于${c.excludes}`, c.limit].filter(Boolean).join('；');
};
const pick = (b) => `### ${b.ed.pick.order}. ${b.displayName}

${profiles[b.slug].summary}

${table(['套餐', '流量', '月付', '季付', '年付'], b.plans.filter((p) => ['cycle', 'annual-pack'].includes(p.kind) && !p.limited).map((p) => [p.name, `${p.trafficGB} GB${p.perMonth ? '/月' : ''}`, ...['月付', '季付', '年付'].map((k) => { const x = p.prices.find((y) => y.period === k); return x ? yuan(x.amount) : '无'; })]))}

- **线路与协议：** ${b.lineType}；${b.protocols.join('、')}
- **节点：** ${b.nodesByRegion ?? b.regions}
- **客户端：** ${b.platforms.join('、')}
- **优惠码：** ${coupon(b)}
- **付款：** ${b.support.payment}
- **退款：** ${b.support.refund}
- **购买前留意：** ${profiles[b.slug].checks.join('')}

**${buy(b, `前往${b.displayName}（推广链接）`)}** ｜ ${link('查看完整档案', `/airports/${b.slug}/`)}
`;

const md = `<!-- 本文件由 scripts/build-readme.mjs 生成，修改内容后运行 npm run readme -->

# 代理专区 ProxyZone

**网络代理资讯、机场推荐与年度观察。** 整理 ${list.length} 家机场的套餐价格、流量规则、客户端与退款条件，也解释代理、VPN、Clash 与节点各自负责什么。

${[['网站首页', '/'], ['机场推荐', '/airports/'], ['套餐对比', '/compare/'], ['网络代理资讯', '/news/'], ['知识百科', '/guides/'], ['作者编辑', '/author/']].map(([t, p]) => link(t, p)).join(' ｜ ')}

> [!IMPORTANT]
> **推广说明：** 本页列出的品牌与本站均为推广合作关系，「前往购买」和「前往某品牌」都是推广链接，通过它们购买后，本站可能获得佣金。编辑精选的名单与顺序由人工指定，不是测试名次。详见${link('推广关系声明', '/disclosure/')}。

## 目录

- [网络代理资讯](#网络代理资讯)
- [机场推荐：编辑精选](#机场推荐编辑精选)
- [更多机场品牌](#更多机场品牌)
- [选购与使用指南](#选购与使用指南)
- [关于作者](#关于作者)

## 网络代理资讯

${table(['日期', '资讯', '内容'], news.map((n) => [zhDate(n.eventDate), link(n.title, `/news/${n.id}/`), n.description]))}

**近期其他动态**

${recent.map((e) => `- ${zhDate(e.eventDate)}：${e.title}（[${e.sourceName}](${e.sourceUrl.startsWith('/') ? SITE + e.sourceUrl : e.sourceUrl})）`).join('\n')}

全部 ${events.length} 条带来源的记录见${link('年度观察', '/chronicle/')}。

## 机场推荐：编辑精选

价格为实际付款额，核对于 ${checked.map(zhDate).join('至 ')}，以品牌结算页为准。线路、节点数等为品牌资料标注，本站没有逐项验证。

${picks.map(pick).join('\n')}
## 更多机场品牌

按资料导入顺序排列，不代表名次。点品牌名可查看完整套餐、线路和客服信息。

${table(['品牌', '最低月付', '最低年付总额', '优惠码', '退款', '推广链接'], others.map((b) => [link(b.displayName, `/airports/${b.slug}/`), price(cheapest(b, '月付', ['cycle'])), price(cheapest(b, '年付', ['cycle', 'annual-pack'])), b.coupon.code ? code(b.coupon.code) : '无', refund[b.ed.refund], buy(b)]))}

优惠码大多只适用于部分套餐或新用户，资料没有注明有效期，付款前请在结算页确认折扣生效。需要并排比较，可以使用${link('套餐对比', '/compare/')}。

## 选购与使用指南

${guides.map((g) => `- ${link(g.title, `/guides/${g.id}/`)}`).join('\n')}

第一次购买某个品牌，建议从月付开始，确认常用网站、设备和晚间使用都没有问题，再考虑更长的周期。

## 关于作者

**${author.name}**，${author.role}。${author.short}经历与编辑原则见${link('作者编辑', author.href)}。

## 使用说明

- 本站不提供代理、VPN 或节点服务，不发布免费节点和订阅链接，也不是 Clash 或所列品牌的官方网站。
- 文章使用 AI 工具辅助起草，事实依据列在各页的参考来源中。
- 使用网络工具请遵守所在地的法律法规。

网站使用 Astro 构建，本地运行、维护与部署方法见[开发说明](docs/development.md)。
`;
writeFileSync('README.md', md);
console.log(`README：精选 ${picks.length} 家，其他 ${others.length} 家，资讯 ${news.length} 篇，指南 ${guides.length} 篇，${(Buffer.byteLength(md) / 1024).toFixed(1)} KB`);
