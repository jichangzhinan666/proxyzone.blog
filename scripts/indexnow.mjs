// 上线后通知 IndexNow。默认只预览；加 --send 才会真正提交。
// 用法：npm run indexnow -- /airports/ /guides/xxx/          预览
//       npm run indexnow -- --send /airports/                提交
import { readdirSync, readFileSync } from 'node:fs';

const host = 'proxyzone.blog';
const keyFile = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('public/ 中没有 IndexNow 密钥文件');
const key = readFileSync(`public/${keyFile}`, 'utf8').trim();
const args = process.argv.slice(2);
const send = args.includes('--send');
const paths = args.filter((a) => a.startsWith('/'));
const sitemap = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urlList = paths.length ? paths.map((p) => `https://${host}${p}`) : sitemap;
for (const u of urlList) if (!sitemap.includes(u)) throw new Error(`${u} 不在 sitemap 中，请检查路径与末尾斜杠`);

console.log(`${send ? '提交' : '预览'} ${urlList.length} 个 URL\n${urlList.join('\n')}`);
if (!send) { console.log('\n未提交。确认网站已上线后加 --send。'); process.exit(0); }
const live = await fetch(`https://${host}/${keyFile}`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
if (live.trim() !== key) throw new Error(`线上还读取不到 https://${host}/${keyFile}，请先完成部署`);
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList }) });
console.log(`IndexNow 返回 ${r.status}（200 或 202 表示已接收，不代表已收录）`);
if (!r.ok) process.exit(1);
