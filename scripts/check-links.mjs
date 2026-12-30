// 检查构建产物中的外部链接。跳过品牌推广链接，避免自动访问产生虚假点击。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { brands } from './load-data.mjs';

const skip = new Set(brands.map((b) => b.affiliateUrl));
const urls = new Map();
for (const f of readdirSync('dist', { recursive: true }).filter((x) => String(x).endsWith('.html'))) {
  const html = readFileSync(path.join('dist', String(f)), 'utf8');
  for (const m of html.matchAll(/<a\b[^>]*\shref="(https?:[^"]+)"/g)) {
    const u = m[1].replace(/&amp;|&#38;/g, '&').split('#')[0];
    if (!skip.has(u) && !u.startsWith('https://proxyzone.blog')) urls.set(u, String(f));
  }
}
const results = [];
const queue = [...urls.keys()];
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let u; (u = queue.shift()); ) {
    let status = 0, note = '';
    for (let i = 0; i < 2 && !(status >= 200 && status < 400); i++) {
      try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } }); status = r.status; if (r.url !== u) note = r.url; await r.body?.cancel(); } catch (e) { note = e.name; }
    }
    results.push({ url: u, status, note });
  }
}));
results.sort((a, b) => a.status - b.status);
const bad = results.filter((r) => !(r.status >= 200 && r.status < 400));
writeFileSync('docs/external-links.json', JSON.stringify({ checkedAt: new Date().toISOString(), skippedAffiliate: skip.size, results }, null, 2));
console.log(`外部链接 ${results.length} 个，可访问 ${results.length - bad.length}，异常 ${bad.length}；跳过推广链接 ${skip.size} 个`);
for (const r of bad) console.log(`  ${r.status || '失败'} ${r.url} ${r.note}（见 ${urls.get(r.url)}）`);
process.exitCode = bad.length ? 1 : 0;
