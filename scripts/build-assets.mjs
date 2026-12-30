// 生成原创图像资源：版画式 Hero、图标、OG 图，以及压缩后的测速截图。
// 图中的经纬线与节点全部由随机种子生成，不对应真实地理位置。用法：npm run assets
import { writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

let seed = 20261229;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const f = (n) => n.toFixed(1);
const W = 760, H = 760, CX = 400, CY = 410, R = 285;
const tilt = 0.42, spin = 0.5;

// 正交投影；返回屏幕坐标与朝向（z>0 为可见面）
const project = (lat, lon, r = R) => {
  const x = Math.cos(lat) * Math.sin(lon + spin), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon + spin);
  const y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
  return [CX + x * r, CY - y * r, z];
};
const path = (pts) => {
  let d = '', pen = false;
  for (const [x, y, z] of pts) { if (z < 0) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${f(x)} ${f(y)}`; pen = true; }
  return d;
};
const range = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

let grid = '';
for (let i = -5; i <= 5; i++) grid += path(range(120).map((t) => project((i * Math.PI) / 12, t * 2 * Math.PI)));
for (let i = 0; i < 24; i++) grid += path(range(60).map((t) => project((t - 0.5) * Math.PI, (i * Math.PI) / 12)));

// 雕版排线：右下暗部用弧线加密，线宽随暗度变化
let hatch = '';
for (let i = 0; i < 74; i++) {
  const y = CY - R + (i + 0.5) * ((2 * R) / 74), half = Math.sqrt(Math.max(0, R * R - (y - CY) ** 2));
  const k = (y - (CY - R)) / (2 * R), start = CX + half * (0.92 - 1.35 * k), end = CX + half;
  if (end - start < 6) continue;
  hatch += `<path d="M${f(start)} ${f(y)}Q${f((start + end) / 2)} ${f(y + 5 + 7 * k)} ${f(end)} ${f(y)}" stroke-width="${(0.5 + 1.25 * k).toFixed(2)}"/>`;
}

const nodes = [];
for (let tries = 0; nodes.length < 15 && tries < 4000; tries++) {
  const lat = (rnd() - 0.42) * 2.1, lon = rnd() * Math.PI * 2, p = project(lat, lon);
  if (p[2] > 0.28 && nodes.every((n) => Math.hypot(n.p[0] - p[0], n.p[1] - p[1]) > 74)) nodes.push({ lat, lon, p });
}
nodes.sort((a, b) => a.p[0] - b.p[0]);
const arc = (a, b, lift) => {
  const [x1, y1] = a.p, [x2, y2] = b.p, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = mx - CX, dy = my - CY, l = Math.hypot(dx, dy) || 1, len = Math.hypot(x2 - x1, y2 - y1);
  return `M${f(x1)} ${f(y1)}Q${f(mx + (dx / l) * len * lift)} ${f(my + (dy / l) * len * lift - len * 0.16)} ${f(x2)} ${f(y2)}`;
};
const pairs = [];
nodes.forEach((a, i) => nodes.map((b, j) => [Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]), j]).filter(([, j]) => j > i).sort((x, y) => x[0] - y[0]).slice(0, 2).forEach(([, j]) => pairs.push([a, nodes[j]])));
const hub = nodes.reduce((m, n) => (Math.hypot(n.p[0] - CX, n.p[1] - CY) < Math.hypot(m.p[0] - CX, m.p[1] - CY) ? n : m));
const trunk = [nodes[0], nodes.at(-1), nodes[3], nodes.at(-4)].filter((n) => n !== hub).map((n) => arc(hub, n, 0.55));

const mark = (n, main) => {
  const [x, y] = n.p;
  return main
    ? `<circle cx="${f(x)}" cy="${f(y)}" r="17" fill="#153E32"/><circle cx="${f(x)}" cy="${f(y)}" r="16" fill="none" stroke="#C39A5B" stroke-width="1.4"/><circle cx="${f(x)}" cy="${f(y)}" r="10.5" fill="none" stroke="#C39A5B" stroke-width=".9"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#E3C48D"/>`
    : `<circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#153E32"/><circle cx="${f(x)}" cy="${f(y)}" r="7" fill="none" stroke="#EFE7D2" stroke-width="1.3"/><circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="#EFE7D2"/>`;
};
// 外环刻度，仿测量仪器边框
let ticks = '';
for (let i = 0; i < 180; i++) {
  const a = (i * Math.PI) / 90, r1 = R + 26, r2 = r1 + (i % 15 === 0 ? 17 : i % 5 === 0 ? 11 : 6);
  ticks += `M${f(CX + Math.cos(a) * r1)} ${f(CY + Math.sin(a) * r1)}L${f(CX + Math.cos(a) * r2)} ${f(CY + Math.sin(a) * r2)}`;
}
const globe = `<g fill="none" stroke-linecap="round">
<g stroke="#DCE9DF" stroke-opacity=".5" stroke-width=".8"><path d="${grid}"/></g>
<g stroke="#DCE9DF" stroke-opacity=".42">${hatch}</g>
<circle cx="${CX}" cy="${CY}" r="${R}" stroke="#EFE7D2" stroke-width="2.2"/>
<circle cx="${CX}" cy="${CY}" r="${R + 7}" stroke="#EFE7D2" stroke-width=".8"/>
<circle cx="${CX}" cy="${CY}" r="${R + 26}" stroke="#C39A5B" stroke-width=".9"/>
<circle cx="${CX}" cy="${CY}" r="${R + 45}" stroke="#C39A5B" stroke-width=".9"/>
<path d="${ticks}" stroke="#C39A5B" stroke-width=".9"/>
<path d="${pairs.map(([a, b]) => arc(a, b, 0.12)).join('')}" stroke="#EFE7D2" stroke-width="1.3"/>
<path d="${trunk.join('')}" stroke="#153E32" stroke-width="6"/><path d="${trunk.join('')}" stroke="#D9B577" stroke-width="2.2"/></g>
${nodes.map((n) => mark(n, n === hub)).join('')}`;

mkdirSync('public/measurements', { recursive: true });
mkdirSync('public/og', { recursive: true });
writeFileSync('public/hero-network.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${globe}</svg>\n`);

// 字标图形：两端节点经由中间节点相连
const icon = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${bg ? '<rect width="64" height="64" rx="12" fill="#153E32"/>' : ''}<g fill="none" stroke="#F4EEDF" stroke-width="4" stroke-linecap="round"><path d="M15 45 32 23 49 45"/></g><circle cx="15" cy="45" r="7" fill="#F4EEDF"/><circle cx="49" cy="45" r="7" fill="#F4EEDF"/><circle cx="32" cy="21" r="10" fill="#153E32" stroke="#D9B577" stroke-width="4"/><circle cx="32" cy="21" r="3.4" fill="#D9B577"/></svg>`;
writeFileSync('public/favicon.svg', icon(true));
const jobs = [
  sharp(Buffer.from(icon(true)), { density: 400 }).resize(180, 180).png().toFile('public/apple-touch-icon.png'),
  sharp(Buffer.from(icon(true)), { density: 400 }).resize(512, 512).png().toFile('public/icon-512.png'),
];

// OG 图：文字用本机宋体渲染成位图
const og = (lines, sub) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#F4EEDF"/><rect x="730" width="470" height="630" fill="#153E32"/><svg x="640" y="-20" width="670" height="670" viewBox="0 0 ${W} ${H}"><svg x="0" y="0"><clipPath id="c"><rect x="103" width="700" height="${H}"/></clipPath><g clip-path="url(#c)">${globe}</g></svg></svg><g font-family="Noto Serif SC, Source Han Serif SC, SimSun, serif" font-weight="700" fill="#153E32" stroke="#153E32" stroke-width="1.8" stroke-linejoin="round">${lines.map((l, i) => `<text x="72" y="${250 + i * 84}" font-size="64">${l}</text>`).join('')}</g><g font-family="Microsoft YaHei, Noto Sans SC, sans-serif"><text x="72" y="130" font-size="30" font-weight="700" fill="#102D26">代理专区 ProxyZone</text><text x="72" y="500" font-size="26" fill="#506258">${sub}</text></g></svg>`;
for (const [name, lines, sub] of [
  ['default', ['网络代理资讯', '与年度观察'], '品牌档案 · 技术知识 · 来源记录'],
  ['airports', ['机场推荐', '与品牌资料库'], '套餐、线路、客户端与核实日期'],
  ['guides', ['网络代理', '知识百科'], '原理、选购与安全边界'],
  ['chronicle', ['网络代理', '年度观察'], '每条记录都附原始来源'],
]) jobs.push(sharp(Buffer.from(og(lines, sub))).png({ palette: true, quality: 90 }).toFile(`public/og/${name}.png`));

const src = { breezenet: ['png', 1400], dalaoyun: ['webp', 568], flyv: ['png', 1920], muguang: ['png', 1920], tiziyun: ['png', 1920], wavenet: ['png', 1920], lingdongyun: ['png', 1920], yinxingren: ['png', 1920] };
for (const [slug, [ext, width]] of Object.entries(src)) jobs.push(sharp(`data/source/measurements/${slug}.${ext}`).resize({ width }).webp({ quality: 82 }).toFile(`public/measurements/${slug}.webp`).then((i) => console.log(slug, i.width, i.height, `${Math.round(i.size / 1024)}KB`)));
await Promise.all(jobs);
console.log('assets ok');
