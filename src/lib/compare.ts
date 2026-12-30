import { lowestMonthly, lowestAnnual, maxTraffic, measurementOf, refundLabel, relationLabel, traffic, yuan, type Brand } from './brands';

// 300 GB 上下的月付档，用于在相近流量下比较价格
const near300 = (b: Brand) => b.plans.filter((p) => p.kind === 'cycle' && !p.limited && p.trafficGB! >= 250 && p.trafficGB! <= 400)
  .map((p) => ({ p, a: p.prices.find((x) => x.period === '月付')?.amount })).filter((x) => x.a).sort((x, y) => Math.abs(x.p.trafficGB! - 300) - Math.abs(y.p.trafficGB! - 300))[0];
const packs = (b: Brand) => b.plans.filter((p) => p.kind === 'data-pack');
export const rows: [string, (b: Brand) => string][] = [
  ['商业关系', relationLabel],
  ['开始运营', (b) => b.founded ?? '待核实'],
  ['最低月付', (b) => { const l = lowestMonthly(b); return `${yuan(l.amount)}，${l.plan.name}，${traffic(l.plan)}`; }],
  ['300 GB 上下的月付', (b) => { const x = near300(b); return x ? `${yuan(x.a!)}，${traffic(x.p)}，约 ¥${(x.a! / x.p.trafficGB!).toFixed(2)}/GB` : '没有 250 到 400 GB 的月付档'; }],
  ['最低年付总额', (b) => { const l = lowestAnnual(b); return l ? `${yuan(l.amount)}，${l.plan.name}，${traffic(l.plan)}` : '待核实'; }],
  ['单档最大流量', (b) => `${maxTraffic(b)} GB/月`],
  ['周期套餐付款周期', (b) => [...new Set(b.plans.filter((p) => p.kind === 'cycle').flatMap((p) => p.prices.map((x) => x.period)))].join('、')],
  ['不过期流量包', (b) => packs(b).length ? `${packs(b).length} 款，${yuan(Math.min(...packs(b).map((p) => p.prices[0]!.amount)))} 起` : '没有'],
  ['支持平台', (b) => b.platforms.join('、')],
  ['协议', (b) => b.protocols.join('、')],
  ['线路标注', (b) => b.lineType],
  ['节点总数', (b) => b.nodeTotal ?? '待核实'],
  ['设备数', (b) => b.devices],
  ['优惠码', (b) => `${b.coupon.code}，${b.coupon.discount!.replace(/（.*）/, '')}${b.coupon.limit ? `，${b.coupon.limit}` : ''}`],
  ['退款', (b) => `${refundLabel[b.ed.refund]}：${b.support.refund}`],
  ['试用', (b) => b.support.trial ?? '待核实'],
  ['付款方式', (b) => b.support.payment ?? '待核实'],
  ['客服', (b) => `${b.support.channels}${b.support.hours ? `；${b.support.hours}` : ''}`],
  ['测试记录', (b) => { const m = measurementOf(b.slug); return !m ? '暂无可核实实测' : `${m.kind === 'latency' ? '延迟快照' : m.kind === 'bandwidth' ? '五地区带宽' : '机房测速'}，${m.testedAt ? m.testedAt.slice(0, 10) : '未标测试时间'}`; }],
  ['资料核实', (b) => b.evidence.checkedAt],
];
