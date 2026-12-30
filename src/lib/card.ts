// 品牌卡片的派生字段：全部由现有数据计算，缺失时返回「待核实」，不补造。
import { measurementOf, refundLabel, yuan, type Brand, type Plan } from './brands';
import { profiles } from '../data/profiles';

export const UNKNOWN = '待核实';
export const profileOf = (b: Brand) => profiles[b.slug];
export const pad = (n: number) => String(n).padStart(2, '0');
/** 年付总额折成单月，只作比较 */
export const perMonthOf = (annual: number) => yuan(Math.round((annual / 12) * 100) / 100);

export const priceUnit = (period: string) => ({ 月付: '/月', 季付: '/季', 半年付: '/半年', 年付: '/年', 两年付: '/两年', 三年付: '/三年' })[period] ?? '，一次性';
export const priceParts = (p: Plan) => p.prices.map((x) => `${x.months ? x.period : '一次性'} ${yuan(x.amount)}`);

const CLIENTS = ['Clash Verge', 'Clash', 'Shadowrocket', 'sing-box', 'FlClash', 'v2rayN'];
/** 只列资料原文出现过的客户端名称 */
export function clientsOf(b: Brand): string[] {
  let t = `${b.thirdParty ?? ''} ${b.subscription ?? ''}`;
  return CLIENTS.filter((c) => { const hit = t.includes(c); if (c === 'Clash Verge') t = t.replaceAll(c, ''); return hit; });
}

export const resetOf = (b: Brand) => b.trafficRules[0] ?? UNKNOWN;
export function trialOf(b: Brand): string {
  const t = b.support.trial;
  if (!t) return `试用${UNKNOWN}`;
  return /无免费|不提供/.test(t) ? '没有免费试用' : /未见/.test(t) ? '未见试用说明' : '试用需问客服';
}
export const refundOf = (b: Brand) => ({ label: refundLabel[b.ed.refund], text: b.support.refund ?? UNKNOWN, trial: trialOf(b) });
export function couponOf(b: Brand) {
  const c = b.coupon;
  if (!c.code) return null;
  return { code: c.code, off: (c.discount ?? '').replace(/（.*）/, ''), scope: c.appliesTo ?? `适用范围${UNKNOWN}`, excludes: c.excludes, limit: c.limit };
}
/** 资料中无法识别的平台名不展示，见 docs/source-audit.md */
export const services = (s: string | null) => (s ?? '').replace(/\s*等$/, '').split('、').filter((x) => x && x !== 'HUGO');

export interface Evidence { short: string; when: string; limit: string }
export function evidenceOf(b: Brand): Evidence | null {
  const m = measurementOf(b.slug);
  if (!m) return null;
  const when = m.testedAt ? `测试时间 ${m.testedAt}` : '原图未标注测试时间';
  if (m.kind === 'bandwidth') {
    const d = m.rows.map((r) => r.down);
    return { short: `五地区带宽记录，下载 ${Math.min(...d)} 到 ${Math.max(...d)} Mbps`, when, limit: '每地只有一次记录，可能受本地宽带上限影响，不能证明长期速度。' };
  }
  const total = m.rows.reduce((n, r) => n + r.total, 0), ok = m.rows.reduce((n, r) => n + r.ok, 0);
  return m.kind === 'latency'
    ? { short: `节点延迟快照，${total} 个节点中 ${total - ok ? `${total - ok} 个超时` : '没有超时'}`, when, limit: '延迟不能换算为带宽，一次快照也不能证明长期稳定。' }
    : { short: `机房测速，${total} 个节点中 ${ok} 个测出速度`, when, limit: '在 9 Gbps 机房线路上测得，家用宽带不会得到相同数字，也不能与其他品牌直接排名。' };
}

/** 本品牌尚缺的资料，按字段逐项判断 */
export function missingOf(b: Brand): string[] {
  return [
    !b.officialUrl && '官网地址', b.coupon.code && '优惠码有效期', !b.support.hours && '客服时间', !b.nodesByRegion && '各地区节点数',
    !measurementOf(b.slug) && '可采用的测速记录',
  ].filter((x): x is string => Boolean(x));
}
