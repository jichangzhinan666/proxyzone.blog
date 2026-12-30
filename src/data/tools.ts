// 工具目录。版本与日期取自项目发布页或应用商店，核对日期见 TOOLS_CHECKED。
export type Platform = 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux';
export const platforms: Platform[] = ['Windows', 'macOS', 'Android', 'iOS', 'Linux'];
export interface Tool {
  name: string;
  url: string;
  linkLabel: string;
  platforms: Platform[];
  core: string;
  status: string;
  note: string;
  /** 能直接读取 Clash 格式（YAML）配置 */
  clashConfig: boolean;
  price: string;
}
export const TOOLS_CHECKED = '2026-12-29';
export const tools: Tool[] = [
  {
    name: 'Clash Verge Rev', url: 'https://github.com/clash-verge-rev/clash-verge-rev', linkLabel: 'GitHub 项目页', platforms: ['Windows', 'macOS', 'Linux'],
    core: 'mihomo', status: 'v2.6.0，2026-12-15', note: '桌面端图形界面，不支持 Windows 7。发布页含第三方推广链接，不代表项目推荐。', clashConfig: true, price: '开源免费',
  },
  {
    name: 'FlClash', url: 'https://github.com/concord-net/FlClash', linkLabel: 'GitHub 项目页', platforms: ['Windows', 'macOS', 'Android', 'Linux'],
    core: 'Concord（项目所称内核）', status: 'v0.9.7，2026-12-20', note: '手机与桌面使用同一套界面，发布页位于 concord-net 组织。', clashConfig: true, price: '开源免费',
  },
  {
    name: 'Clash Meta for Android', url: 'https://github.com/MetaCubeX/ClashMetaForAndroid', linkLabel: 'GitHub 项目页', platforms: ['Android'],
    core: 'mihomo', status: 'v2.11.39，2026-12-24', note: '最低 Android 5.0，项目建议 7.0 以上。', clashConfig: true, price: '开源免费',
  },
  {
    name: 'Stash', url: 'https://stash.ws/download/', linkLabel: '官方下载页', platforms: ['iOS', 'macOS', 'Android'],
    core: '自有实现', status: 'iOS 与 macOS 为正式版，Android 为早期版本', note: '使用 YAML 配置。官方另提供 Windows 早期构建，本目录暂不列为正式支持。', clashConfig: true, price: 'iOS 美区标价 $5.99，Mac 单独授权',
  },
  {
    name: 'Shadowrocket', url: 'https://apps.apple.com/us/app/shadowrocket/id932747118', linkLabel: 'App Store 页面', platforms: ['iOS', 'macOS'],
    core: '自有实现', status: 'App Store 在架', note: '中文用户常称「小火箭」。认准开发者 Shadow Launch Technology Limited，不要购买共享账号。', clashConfig: false, price: '美区标价 $2.99',
  },
  {
    name: 'sing-box 官方客户端', url: 'https://sing-box.sagernet.org/clients/', linkLabel: '官方文档', platforms: ['Windows', 'macOS', 'Android', 'iOS', 'Linux'],
    core: 'sing-box', status: 'v1.14.12，2026-12-28', note: 'iOS 版名称为 sing-box MT。使用自己的 JSON 配置，不直接读取 Clash 的 YAML。', clashConfig: false, price: '开源免费',
  },
  {
    name: 'v2rayN', url: 'https://github.com/2dust/v2rayN', linkLabel: 'GitHub 项目页', platforms: ['Windows', 'macOS', 'Linux'],
    core: 'Xray、sing-box 等', status: '8.0.7，2026-12-29，预发布', note: '近期 8.0 版本在 GitHub 上标记为预发布，追求稳定的用户可以留意标记变化。', clashConfig: false, price: '开源免费',
  },
  {
    name: 'v2rayNG', url: 'https://github.com/2dust/v2rayNG', linkLabel: 'GitHub 项目页', platforms: ['Android'],
    core: 'Xray', status: '2.4.9，2026-12-25，预发布', note: '2.4.4 起支持 MASQUE，并重做了 Android TV 界面。', clashConfig: false, price: '开源免费',
  },
  {
    name: 'Hiddify', url: 'https://github.com/hiddify/hiddify-app', linkLabel: 'GitHub 项目页', platforms: ['Windows', 'macOS', 'Android', 'iOS', 'Linux'],
    core: 'sing-box 分支', status: '正式版 v5.9.15，2026-11-19', note: '会显示订阅的剩余天数与剩余流量。6.x 目前为预发布。', clashConfig: false, price: '开源免费',
  },
];

export interface VpnEntry { name: string; url: string; price: string; refund: string; facts: string; limits: string }
export const vpns: VpnEntry[] = [
  {
    name: 'Mullvad VPN', url: 'https://mullvad.net/en/pricing', price: '€5/月，月付与年付同价，含增值税', refund: '14 天退款保证，现金付款除外',
    facts: '注册不要求个人信息，使用编号账号；官方政策声明不保存活动日志。', limits: '没有长周期折扣。',
  },
  {
    name: 'Proton VPN', url: 'https://protonvpn.com/pricing', price: '有免费版；Plus 月付 $9.99，两年首期共 $83.76', refund: '付费版 30 天退款保证',
    facts: '免费版标注无广告、不限流量，1 台设备，随机连接 10 个国家的服务器。', limits: '两年方案到期后按每年 $83.88 续费，长期成本要按续费价计算。',
  },
];
