import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { brands } from '../lib/brands';
import { sortedEvents, YEAR_PAGES } from '../data/events';
import { TOOLS_CHECKED } from '../data/tools';
import { changes } from '../data/changelog';
import { SITE, abs, iso } from '../lib/site';

// lastmod 只取内容自身的日期，不使用构建时间。页面有实质修改时，更新对应内容的 updated 字段。
export const GET: APIRoute = async () => {
  const [topics, guides, news] = await Promise.all([getCollection('topics'), getCollection('guides'), getCollection('news')]);
  const mod = (e: { data: { published: Date; updated?: Date } }) => iso(e.data.updated ?? e.data.published);
  const max = (...d: string[]) => d.sort().at(-1)!;
  const gMax = max(SITE.published, ...guides.map(mod)), nMax = max(SITE.published, ...news.map(mod));
  const eMax = max(SITE.published, ...sortedEvents.map((e) => e.reviewedAt)), cMax = changes[0]!.date;
  const brandMod = (b: (typeof brands)[number]) => max(SITE.published, b.evidence.checkedAt);
  const bMax = max(...brands.map(brandMod));
  const urls: [string, string][] = [
    ['/', max(gMax, nMax, eMax, bMax)],
    ['/airports/', bMax], ['/compare/', bMax],
    ...topics.map((t): [string, string] => [`/${t.id}/`, t.id === 'proxy-tools' || t.id === 'vpn' ? max(mod(t), TOOLS_CHECKED) : mod(t)]),
    ['/chronicle/', eMax], ...YEAR_PAGES.map((y): [string, string] => [`/chronicle/${y}/`, SITE.published]),
    ['/news/', nMax], ...news.map((n): [string, string] => [`/news/${n.id}/`, mod(n)]),
    ['/guides/', gMax], ...guides.map((g): [string, string] => [`/guides/${g.id}/`, mod(g)]),
    ...brands.map((b): [string, string] => [`/airports/${b.slug}/`, brandMod(b)]),
    ['/methodology/', SITE.published], ['/about/', '2026-12-30'], ['/author/', max('2026-12-30', gMax, nMax, cMax)], ['/disclosure/', SITE.published], ['/changelog/', cMax],
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${abs(u)}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
