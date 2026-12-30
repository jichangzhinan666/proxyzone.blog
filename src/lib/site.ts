import { author } from '../data/author';

export const SITE = {
  url: 'https://proxyzone.blog',
  name: '代理专区',
  en: 'ProxyZone',
  /** 内容首次发布日期；若实际部署日不同，请同步修改 */
  published: '2026-12-29',
  byline: author.name,
  /** 填写真实邮箱后，关于页与页脚会自动显示联系入口 */
  contactEmail: '',
};

export const nav = [
  { href: '/airports/', label: '机场推荐' },
  { href: '/proxy/', label: '网络代理' },
  { href: '/proxy-tools/', label: '代理工具' },
  { href: '/chronicle/', label: '年度档案' },
  { href: '/news/', label: '资讯' },
  { href: '/guides/', label: '知识百科' },
  { href: author.href, label: '作者编辑' },
];

export const topicLinks: { href: string; label: string }[] = [
  { href: '/proxy/', label: '网络代理是什么' },
  { href: '/proxy-tools/', label: '代理工具指南' },
  { href: '/vpn/', label: 'VPN 推荐与选购' },
  { href: '/clash-airports/', label: 'Clash 机场与订阅' },
  { href: '/nodes/', label: '机场节点与线路' },
  { href: '/ladder/', label: '梯子推荐与选购' },
  { href: '/free-nodes/', label: '免费节点风险' },
];

export const abs = (p: string) => new URL(p, SITE.url).href;
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const zhDate = (d: string | Date) => {
  const [y, m, day] = (typeof d === 'string' ? d : iso(d)).split('-').map(Number);
  return day ? `${y} 年 ${m} 月 ${day} 日` : `${y} 年 ${m} 月`;
};
