// Node 22.18+ 可直接加载只含可擦除类型的 .ts 文件，脚本与页面因此共用同一份数据。
import { readFileSync } from 'node:fs';
export const brands = JSON.parse(readFileSync(new URL('../src/data/brands.generated.json', import.meta.url), 'utf8'));
export { editorial } from '../src/data/editorial.ts';
export { profiles } from '../src/data/profiles.ts';
export { events, categories } from '../src/data/events.ts';
export { measurements } from '../src/data/measurements.ts';
export { tools, vpns } from '../src/data/tools.ts';
