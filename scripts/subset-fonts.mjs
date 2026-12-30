// 构建后运行：收集使用宋体标题的文字，把 Noto Serif SC Bold 裁剪成小体积 woff2。
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import subsetFont from 'subset-font';

const files = readdirSync('dist', { recursive: true }).filter((f) => String(f).endsWith('.html'));
const chars = new Set('0123456789.,¥%:：，。、？！（）「」《》/-–+ GBMbpsABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz');
const tags = /<(h1|h2|h3|h4|summary|dt|dd|b)\b[^>]*>([\s\S]*?)<\/\1>|<p class="price[^>]*>([\s\S]*?)<\/p>|<ul class="entries"[^>]*>([\s\S]*?)<\/ul>/g;
for (const f of files) {
  const html = readFileSync(path.join('dist', String(f)), 'utf8');
  for (const m of html.matchAll(tags)) for (const c of (m[2] ?? m[3] ?? m[4]).replace(/<[^>]+>/g, '')) if (c > ' ') chars.add(c);
}
const src = createRequire(import.meta.url).resolve('@expo-google-fonts/noto-serif-sc/700Bold/NotoSerifSC_700Bold.ttf');
const out = await subsetFont(readFileSync(src), [...chars].join(''), { targetFormat: 'woff2' });
for (const d of ['dist/fonts', 'public/fonts']) { mkdirSync(d, { recursive: true }); writeFileSync(`${d}/pz-serif.woff2`, out); }
console.log(`标题字体：${chars.size} 个字形，${(out.length / 1024).toFixed(0)} KB`);
