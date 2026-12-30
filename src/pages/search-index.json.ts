import { author } from '../data/author';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { brands, lowestMonthly, yuan } from '../lib/brands';
import { sortedEvents } from '../data/events';
import { tools } from '../data/tools';

const plain = (s: string) => s.replace(/\]\([^)]*\)/g, '').replace(/[#*`|>[\]-]+/g, ' ').replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async () => {
  const [topics, guides, news] = await Promise.all([getCollection('topics'), getCollection('guides'), getCollection('news')]);
  const docs = [
    ...brands.map((b) => { const l = lowestMonthly(b); return { t: b.displayName, u: `/airports/${b.slug}/`, k: '品牌档案', d: `最低月付 ${yuan(l.amount)}，${l.plan.trafficGB} GB。${b.lineType}`, x: [b.englishName, ...b.aliases, ...b.protocols, ...b.platforms, b.regions, b.support.refund, b.support.payment, b.ed.lead].join(' ') }; }),
    ...topics.map((t) => ({ t: t.data.h1, u: `/${t.id}/`, k: '专题', d: t.data.description, x: plain(t.body ?? '') + (t.id === 'proxy-tools' ? tools.map((x) => x.name).join(' ') : '') })),
    ...guides.map((g) => ({ t: g.data.title, u: `/guides/${g.id}/`, k: '知识百科', d: g.data.description, x: plain(g.body ?? '') })),
    ...news.map((n) => ({ t: n.data.title, u: `/news/${n.id}/`, k: '资讯', d: n.data.description, x: plain(n.body ?? '') })),
    ...sortedEvents.filter((e) => !e.newsSlug).map((e) => ({ t: e.title, u: `/chronicle/#y-${e.id}`, k: `年度事件，${e.eventDate}`, d: e.factSummary, x: e.impact ?? '' })),
    { t: '代理品牌对比', u: '/compare/', k: '工具', d: '选择 2 到 4 家品牌并排比较价格、平台、协议与退款。', x: '对比 比较 套餐' },
    { t: '资料与评估方法', u: '/methodology/', k: '关于本站', d: '品牌资料来源、测试记录与编辑精选的依据。', x: '测速 核实 推荐 排名' },
    { t: '推广关系与编辑透明度', u: '/disclosure/', k: '关于本站', d: '收录品牌与本站均为推广合作关系。', x: '广告 佣金 返佣' },
    { t: '作者编辑：啊旺', u: '/author/', k: '关于本站', d: author.short, x: ['作者 编辑 顾问 创立', ...author.focus].join(' ') },
    { t: '关于代理专区', u: '/about/', k: '关于本站', d: '站点做什么、不做什么，以及隐私说明。', x: '联系 隐私 编辑' },
  ];
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
