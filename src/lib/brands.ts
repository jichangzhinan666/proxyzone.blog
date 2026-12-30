import raw from '../data/brands.generated.json';
import { editorial, type Editorial } from '../data/editorial';
import { measurements } from '../data/measurements';

export interface Price { period: string; months: number | null; amount: number }
export interface Plan {
  name: string;
  kind: 'cycle' | 'annual-pack' | 'data-pack' | 'custom';
  trafficGB: number | null;
  perMonth: boolean;
  prices: Price[];
  note: string;
  limited: boolean;
}
export interface Brand extends Omit<(typeof raw)[number], 'plans'> { plans: Plan[]; ed: Editorial }

export const brands: Brand[] = (raw as unknown as Brand[])
  .map((b) => ({ ...b, ed: editorial[b.slug]! }))
  // 编辑精选三家在前，其余保持资料导入顺序（不代表名次）
  .sort((a, b) => (a.ed.pick?.order ?? 9) - (b.ed.pick?.order ?? 9) || a.sourceOrder - b.sourceOrder);

export const picks = brands.filter((b) => b.ed.pick);
export const measurementOf = (slug: string) => measurements[slug];

export const yuan = (n: number) => `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`;
export const traffic = (p: Plan) => (p.trafficGB ? `${p.trafficGB} GB${p.perMonth ? '/月' : ''}` : '以客服报价为准');

const cheapest = (b: Brand, period: string, kinds: Plan['kind'][]) =>
  b.plans
    .filter((p) => kinds.includes(p.kind) && !p.limited)
    .flatMap((p) => p.prices.filter((x) => x.period === period).map((x) => ({ plan: p, amount: x.amount })))
    .sort((a, z) => a.amount - z.amount)[0];

/** 最低月付：只看常规周期套餐的真实月付金额，不含限时档，也不用年付折算 */
export const lowestMonthly = (b: Brand) => cheapest(b, '月付', ['cycle'])!;
/** 最低年付总额：写明年付价的套餐里，一次支付金额最低的一款 */
export const lowestAnnual = (b: Brand) => cheapest(b, '年付', ['cycle', 'annual-pack']);
export const maxTraffic = (b: Brand) => Math.max(...b.plans.filter((p) => p.kind === 'cycle').map((p) => p.trafficGB ?? 0));

export const relationLabel = (b: Brand) => (b.ed.relation === 'self' ? '本站关联 / 自营品牌' : '推广合作');
export const refundLabel = { yes: '写明可申请', ask: '需先问客服', no: '不支持退款' } as const;
export const lastChecked = brands.map((b) => b.evidence.checkedAt).sort().at(-1)!;
export const kindLabel = { cycle: '周期套餐', 'annual-pack': '年付小包', 'data-pack': '不过期流量包', custom: '独享与定制' } as const;
