// 从用户提供的读者版 MD 解析品牌字段。数值只来自 `- 字段：值` 列表，不取解读段落。
// 用法：npm run import:brands
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'data/source/brands-2026-12-23.md';
const SLUGS = {
  灵动云: 'lingdongyun', 暮光加速: 'muguang', 微风网络: 'breezenet', 飞猫云: 'flycat', 大佬云: 'dalaoyun',
  飞V: 'flyv', 浪网: 'wavenet', 隐形人: 'yinxingren', 梯子云: 'tiziyun', 无忧连接: 'wuyoulink',
  Firefly: 'firefly', 全球云: 'quanqiuyun', 唯兔云: 'onlyrabbit', 灵猫网络: 'civetnet', 跨界云: 'kuajieyun',
  闪跃: 'flashleap', Sogo云: 'sogoyun', 星岛梦: 'stardream', 光速云: 'lightspeed', 神行加速: 'shenxing',
};
const MONTHS = { 月付: 1, 季付: 3, 半年付: 6, 年付: 12, 两年付: 24, 三年付: 36 };
const PLATFORMS = ['Windows', 'macOS', 'Android', 'iOS', 'Linux', '路由器'];
const PROTOCOLS = ['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'];

const text = readFileSync(SOURCE, 'utf8').replace(/\r/g, '');
const lines = text.split('\n');

const table = [...text.matchAll(/^\| (\d\d) \| ([^|]+) \| ([^|]+) \| (https?:\S+) \|$/gm)]
  .map(([, order, name, en, url]) => ({ order: +order, name: name.trim(), en: en.trim(), url }));

// 每家全文以「标题 + ====」开头，按排名表顺序依次出现
const heads = [];
lines.forEach((l, i) => { if (/^=+$/.test(l) && i > 20) heads.push(i - 1); });
if (heads.length !== table.length) throw new Error(`正文 ${heads.length} 家，排名表 ${table.length} 家`);

const gb = (s) => { const m = s.match(/([\d.]+)\s*(GB|TB)/); return m ? Math.round(+m[1] * (m[2] === 'TB' ? 1000 : 1)) : null; };

function parsePlans(body) {
  const plans = []; const notes = []; let group = '';
  for (const raw of body) {
    const head = raw.match(/^- (.+?)：$/); if (head) { group = head[1]; continue; }
    const m = raw.match(/^ {2}- (.+)$/); if (!m || !group) continue;
    const line = m[1]; const cut = line.search(/：(?=[\d¥月季半年])/);
    if (cut < 0 || !line.includes('¥')) { notes.push(line); continue; }
    const kind = /不限时/.test(group) ? 'data-pack' : /独享|定制/.test(group) ? 'custom' : /年付/.test(group) ? 'annual-pack' : 'cycle';
    let name = line.slice(0, cut); const rest = line.slice(cut + 1);
    const note = [...rest.matchAll(/（([^（）]+)）/g)].map((x) => x[1]).join('；');
    const prices = [...rest.matchAll(/(月付|季付|半年付|两年付|三年付|年付) ¥([\d.]+)/g)].map(([, period, a]) => ({ period, months: MONTHS[period], amount: +a }));
    if (!prices.length) {
      const p = rest.match(/¥([\d.]+)(?:\/(月|年))?/);
      const period = p[2] === '月' ? '月付' : p[2] === '年' ? '年付' : '一次性';
      prices.push({ period, months: MONTHS[period] ?? null, amount: +p[1] });
    }
    const existing = plans.find((x) => x.name === name && x.kind === kind);
    if (existing && kind === 'cycle') { existing.prices.push(...prices); continue; }
    const extra = rest.includes('细节以客服报价为准') && !note.includes('客服报价') ? '细节以客服报价为准' : '';
    plans.push({ name, kind, trafficGB: gb(rest), perMonth: /[GT]B\/月/.test(rest), prices, note: [note, extra].filter(Boolean).join('；'), limited: /限时开放/.test(rest) });
  }
  return { plans, notes };
}

const brands = table.map((t, i) => {
  const chunk = lines.slice(heads[i], heads[i + 1] ?? lines.length);
  const sections = {}; let cur = 'intro';
  chunk.forEach((l, j) => {
    const m = l.match(/^([一二三四五六七八九十])、/);
    if (m && /^-+$/.test(chunk[j + 1] ?? '')) cur = m[1];
    else if (/常见问题$/.test(l)) cur = 'faq';
    (sections[cur] ??= []).push(l);
  });
  const field = (sec, ...keys) => {
    for (const k of keys) for (const l of sections[sec] ?? []) {
      const m = l.match(/^- ([^：:]+)[：:]\s*(.+)$/); if (m && m[1] === k) return m[2].trim();
    }
    return null;
  };
  // 八节里解读列表在前、字段列表在后；取最后一次出现的字段
  const lastField = (sec, k) => (sections[sec] ?? []).map((l) => l.match(/^- ([^：:]+)[：:]\s*(.+)$/)).filter((m) => m && m[1] === k).at(-1)?.[2].trim() ?? null;
  const verify = chunk.find((l) => l.startsWith('资料核实')) ?? '';
  const verified = verify.match(/（依据(.+?)，(\d{4}-\d\d-\d\d) 核对）.*更新日期：(\d{4}-\d\d-\d\d)/);
  const regions = field('二', '节点地区');
  const lineBy = (key) => { const at = sections['二'].findIndex((l) => l.startsWith(key)); return at < 0 ? [] : sections['二'].slice(at + 1).filter((l) => /^ {2}- /.test(l)).map((l) => l.slice(4)); };
  const protocolText = field('二', '协议') ?? field('二', '线路特点') ?? '';
  const platformText = field('五', '支持系统') ?? '';
  const devices = field('五', '设备数') ?? '';
  const { plans, notes } = parsePlans(sections['三']);
  const intro = chunk.slice(0, 6).join('');
  const fieldSection = (sections['二'] ?? []).join('\n');
  const total = (regions + fieldSection).match(/(\d+)(\+)?\s*个?\s*节点/);
  return {
    slug: SLUGS[t.name], displayName: t.name, englishName: t.en, sourceOrder: t.order,
    aliases: (field('一', '别名') ?? '').split('、').filter(Boolean),
    founded: (field('一', '成立时间') ?? intro.match(/(\d{4} 年(?: \d+ 月)?)(?:上线|开始运营|才上线)/)?.[1] ?? '').replace(/\s/g, '') || null,
    officialUrl: (field('一', '官网') ?? '').match(/https?:\S+/)?.[0] ?? null,
    affiliateUrl: t.url,
    regions, nodesByRegion: field('二', '各地区节点数'), nodeTotal: total ? total[1] + (total[2] ?? '') : null,
    lineType: field('二', '线路类型') ?? [...lineBy('- 线路类型'), ...lineBy('- 各地区线路类型')].map((s) => s.replace(/\s*x\s*\d+\s*节点/, '')).join('；'),
    protocols: PROTOCOLS.filter((p) => protocolText.includes(p)),
    ratio: field('二', '倍率'),
    plans, planNotes: notes,
    trafficRules: (sections['四'] ?? []).filter((l) => /^- /.test(l)).map((l) => l.slice(2)),
    devices, platforms: PLATFORMS.filter((p) => platformText.includes(p) || (p === '路由器' && /路由/.test(platformText + devices))),
    platformNote: platformText,
    subscription: field('五', '订阅链接获取'),
    usage: field('五', '使用方式'), clash: field('五', '可导入 Clash'), thirdParty: field('五', '第三方客户端'),
    streaming: field('六', '流媒体'), ai: field('六', 'AI 工具'),
    coupon: { code: field('七', '优惠码'), discount: field('七', '折扣'), appliesTo: field('七', '适用套餐'), excludes: field('七', '不适用'), limit: field('七', '使用限制') },
    support: { channels: lastField('八', '客服渠道'), hours: lastField('八', '客服时间'), refund: lastField('八', '退款'), trial: lastField('八', '试用'), payment: lastField('八', '付款方式') },
    evidence: verified ? { basis: verified[1], checkedAt: verified[2], fileUpdatedAt: verified[3] } : null,
    sourceRef: `${SOURCE}#L${heads[i] + 1}`,
  };
});

// 站长在资料文件之外补充确认的内容。原始 MD 不改，页面在来源处注明「站长补充确认」
const CONFIRMED = {
  breezenet: { date: '2026-12-30', text: '全部节点为 IPLC 专线，日本节点不另作区分', apply: (b) => { b.nodesByRegion = b.nodesByRegion.replace('（含直连）', ''); } },
  flycat: { date: '2026-12-30', text: '月付按订单付款时间计算流量刷新，年付按月刷新', apply: (b) => { b.trafficRules.unshift('月付从订单付款日起计算流量刷新，年付同样按月刷新'); } },
  shenxing: { date: '2026-12-30', text: '周期套餐按订单付款时间计算流量刷新，年付按月刷新', apply: (b) => { b.trafficRules.unshift('周期套餐从订单付款日起计算流量刷新，年付同样按月刷新'); } },
};
for (const b of brands) { const c = CONFIRMED[b.slug]; b.confirmed = c ? { date: c.date, text: c.text } : null; c?.apply(b); }

writeFileSync('src/data/brands.generated.json', JSON.stringify(brands, null, 2) + '\n');
console.log(`已导入 ${brands.length} 家`);
if (process.argv.includes('--print')) for (const b of brands) {
  console.log(`\n${b.sourceOrder} ${b.displayName} | ${b.founded} | 节点 ${b.nodeTotal} | ${b.lineType} | ${b.protocols} | ${b.ratio} | ${b.platforms} | ${b.devices} | 官网 ${b.officialUrl}`);
  for (const p of b.plans) console.log(`   [${p.kind}] ${p.name} ${p.trafficGB}GB${p.perMonth ? '/月' : ''} ${p.prices.map((x) => x.period + x.amount).join(' ')} ${p.note}${p.limited ? ' LIMITED' : ''}`);
  console.log('   notes', b.planNotes.join(' / '), '| 码', Object.values(b.coupon).join(' | '), '\n   客服', Object.values(b.support).join(' | '), '|', Object.values(b.evidence).join(' '));
}
