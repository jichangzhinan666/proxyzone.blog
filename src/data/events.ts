// 年度档案事件。每条都必须有可打开的一手来源；eventDate 为来源页面标注的日期（GitHub 为 UTC）。
export type Category = 'release' | 'industry' | 'brand' | 'security';
export const categories: Record<Category, string> = { release: '技术发布', industry: '行业与标准', brand: '品牌资料更新', security: '知识与安全' };

export interface ChronicleEvent {
  id: string;
  title: string;
  eventDate: string;
  /** 来源只精确到月份时为 month */
  precision: 'day' | 'month';
  category: Category;
  sourceName: string;
  sourceUrl: string;
  sourceType: '官方发布' | '标准文档' | '本站资料复核' | '可核实公告';
  factSummary: string;
  /** 编辑判断，与事实分开展示 */
  impact?: string;
  newsSlug?: string;
  guideSlugs?: string[];
  reviewedAt: string;
  correctionNote?: string;
}

const R = '2026-12-29';
const gh = (repo: string, tag: string) => `https://github.com/${repo}/releases/tag/${tag}`;
const rfc = (n: number) => `https://www.rfc-editor.org/rfc/rfc${n}.html`;
const release = (sourceName: string, repo: string, tag: string) => ({ category: 'release' as const, precision: 'day' as const, sourceName: `${sourceName} 发布页`, sourceUrl: gh(repo, tag), sourceType: '官方发布' as const, reviewedAt: R });
const standard = (n: number) => ({ precision: 'month' as const, sourceName: `RFC ${n}`, sourceUrl: rfc(n), sourceType: '标准文档' as const, reviewedAt: R });

export const events: ChronicleEvent[] = [
  {
    id: 'mihomo-1-19-36', title: 'mihomo 发布 v1.19.36，加入 Naive 入站与出站', eventDate: '2026-12-24',
    ...release('MetaCubeX/mihomo', 'MetaCubeX/mihomo', 'v1.19.36'),
    factSummary: '更新说明列出 Naive 入站与出站支持、Tailscale 出站的 advertise-tags，并修复 Linux 上双栈套接字的 IPv4 流量无法命中 UID / PROCESS-NAME 规则的问题。',
    impact: '依赖按进程分流的 Linux 用户最值得关注这次修复。图形客户端通常要再等一个版本才会内置新内核。',
    guideSlugs: ['clash-client-and-subscription'],
  },
  {
    id: 'dataset-2026-12-23', title: '本站导入 20 家品牌资料，资料文件更新于 2026-12-23', eventDate: '2026-12-23', precision: 'day', category: 'brand',
    sourceName: '资料更新记录', sourceUrl: '/changelog/', sourceType: '本站资料复核', reviewedAt: R,
    factSummary: '资料文件标注：19 家的价格与品牌信息核对于 2026-12-09，无忧连接核对于 2026-12-13，文件整体更新于 2026-12-23。',
    impact: '核对由站长完成，不是第三方独立测试。付款前仍应以品牌结算页为准。',
    guideSlugs: ['choose-proxy-service'],
  },
  {
    id: 'flclash-0-9-7', title: 'FlClash 发布 v0.9.7，缺失代理的配置不再静默回退', eventDate: '2026-12-20',
    ...release('concord-net/FlClash', 'concord-net/FlClash', 'v0.9.7'),
    factSummary: '更新说明写明：配置中的规则若指向不存在的代理，会被拒绝加载，不再静默回退。原 chen08209/FlClash 的发布页地址现在指向 concord-net 组织。',
    impact: '旧配置升级后可能出现「无法加载」，这是原有错误被暴露出来，应检查规则指向的代理组名称。',
    guideSlugs: ['proxy-tools-by-platform'],
  },
  {
    id: 'clash-verge-rev-2-6-0', title: 'Clash Verge Rev 发布 v2.6.0，限制单次订阅下载为 4 MiB', eventDate: '2026-12-15', newsSlug: 'clash-verge-rev-2-6-0',
    ...release('Clash Verge Rev', 'clash-verge-rev/clash-verge-rev', 'v2.6.0'),
    factSummary: '内核升级至 mihomo v1.19.35；修复全局模式默认停在 DIRECT 或 REJECT 导致流量未经代理，并为订阅响应设置 4 MiB 上限。',
    guideSlugs: ['clash-client-and-subscription'],
  },
  {
    id: 'v2rayn-8-0-0', title: 'v2rayN 发布 8.0.0，新增 WebUI 与无头 WebAPI', eventDate: '2026-11-21', newsSlug: 'v2rayn-8-0-0',
    ...release('v2rayN', '2dust/v2rayN', '8.0.0'),
    factSummary: '新增 WebUI 与无头 WebAPI，提供原生 AOT 构建，支持把订阅中的配置域名预解析为 IP，并将 WPF 项目更名为 v2rayN.Windows。',
    guideSlugs: ['proxy-tools-by-platform'],
  },
  {
    id: 'hysteria-2-14-0', title: 'Hysteria 发布 2.14.0，ACL 改用表达式引擎', eventDate: '2026-11-15', newsSlug: 'hysteria-2-14-0',
    ...release('Hysteria', 'HyNetworks/hysteria', 'app/v2.14.0'),
    factSummary: '规则改用基于 expr 的表达式编写，可按客户端验证 ID 与地址匹配；旧语法继续可用，并提供转换与测试命令。',
    guideSlugs: ['how-proxy-requests-work'],
  },
  {
    id: 'hysteria-2-13-0', title: 'Hysteria 发布 2.13.0，修复现代浏览器的 QUIC 嗅探', eventDate: '2026-10-05',
    ...release('Hysteria', 'HyNetworks/hysteria', 'app/v2.13.0'),
    factSummary: '修复 ClientHello 分成多个数据包时无法识别的问题，基于域名的 ACL 规则重新对这类 QUIC 流量生效；同时移除 TUN 的 route.strict 选项。',
    impact: '如果此前发现服务端按域名分流对部分网站无效，可能与这个问题有关。',
  },
  {
    id: 'sing-box-1-14-0', title: 'sing-box 发布 1.14.0，支持 OpenVPN、OpenConnect 并重返 App Store', eventDate: '2026-08-31', newsSlug: 'sing-box-1-14-0',
    ...release('sing-box', 'SagerNet/sing-box', 'v1.14.0'),
    factSummary: '新增 OpenVPN 客户端与服务端、OpenConnect 客户端、Snell 协议，以及 Windows 与 Linux 桌面客户端；iOS 与 tvOS 应用以 sing-box MT 名称重新上架。',
    guideSlugs: ['vpn-vs-proxy', 'proxy-tools-by-platform'],
  },
  {
    id: 'clash-verge-rev-2-5-0', title: 'Clash Verge Rev 发布 v2.5.0，新增订阅二维码分享与后台更新', eventDate: '2026-05-19',
    ...release('Clash Verge Rev', 'clash-verge-rev/clash-verge-rev', 'v2.5.0'),
    factSummary: '新增订阅二维码分享、macOS 托盘速率显示和软件自动更新，修复关闭系统代理后 PAC 模式未完全关闭等问题。',
    impact: '订阅二维码等同于订阅链接本身。截图或投屏时露出二维码，相当于交出账号流量。',
    guideSlugs: ['clash-client-and-subscription'],
  },
  {
    id: 'rfc-9849-ech', title: 'TLS 加密 ClientHello（ECH）成为 RFC 9849', eventDate: '2026-03', category: 'security', newsSlug: 'rfc-9849-ech',
    ...standard(9849),
    factSummary: 'IETF 以标准轨文档发布 TLS Encrypted Client Hello，定义了用服务器公钥加密 ClientHello 消息的机制。',
    guideSlugs: ['vpn-vs-proxy'],
  },
  {
    id: 'sing-box-1-13-0', title: 'sing-box 发布 1.13.0，加入 NaiveProxy 出站与 ICMP 代理', eventDate: '2026-02-28',
    ...release('sing-box', 'SagerNet/sing-box', 'v1.13.0'),
    factSummary: '新增 NaiveProxy 出站、kTLS、ICMP echo（ping）代理支持，并停止支持 Android 5.0。',
    impact: '即便客户端支持代理 ICMP，ping 也只能说明往返时间，不能说明带宽。',
    guideSlugs: ['latency-throughput-stability'],
  },
  {
    id: 'openvpn-2-7-0', title: 'OpenVPN 发布 2.7.0，Windows 默认改用 win-dco 驱动', eventDate: '2026-02-11', newsSlug: 'openvpn-2-7-0',
    ...release('OpenVPN', 'OpenVPN/openvpn', 'v2.7.0'),
    factSummary: '单个服务端可同时处理多个地址、端口和协议；移除 wintun 驱动支持，默认使用 win-dco；Windows 自动服务改以非特权用户运行。',
    guideSlugs: ['vpn-vs-proxy'],
  },
  {
    id: 'clash-verge-rev-2-4-0', title: 'Clash Verge Rev 发布 v2.4.0，重写与内核的通信方式', eventDate: '2025-08-22',
    ...release('Clash Verge Rev', 'clash-verge-rev/clash-verge-rev', 'v2.4.0'),
    factSummary: '采用新的 IPC 机制连接界面与内核，内核升级至 mihomo v1.19.12；发布说明标注 Windows 版本不再支持 Windows 7。',
  },
  {
    id: 'sing-box-1-12-0', title: 'sing-box 发布 1.12.0，重构 DNS 并预告移除旧格式', eventDate: '2025-08-04',
    ...release('sing-box', 'SagerNet/sing-box', 'v1.12.0'),
    factSummary: '重构 DNS 服务器配置，新增 AnyTLS 协议与 Tailscale 端点；说明中写明旧 DNS 格式的兼容将在 1.14.0 移除。',
    impact: '1.14.0 的说明也列出「按约定移除弃用功能」。阅读发布说明时，弃用声明往往比新功能更值得记录。',
    guideSlugs: ['reading-proxy-industry-archives'],
  },
  {
    id: 'v2rayn-7-0-0', title: 'v2rayN 发布 7.0.0，提供 Linux 版本', eventDate: '2024-10-24',
    ...release('v2rayN', '2dust/v2rayN', '7.0.0'),
    factSummary: '重构代码使界面与业务解耦，发布基于 Avalonia UI 的 Linux x64 版本，同时移除 Windows x86 版本。',
    guideSlugs: ['proxy-tools-by-platform'],
  },
  {
    id: 'rfc-9484-connect-ip', title: 'RFC 9484 定义在 HTTP 中代理 IP 数据包', eventDate: '2023-10', category: 'industry',
    ...standard(9484),
    factSummary: '标准描述了通过 HTTP 代理 IP 数据包的方法，更新了此前的 RFC 9298。',
    impact: '代理与 VPN 的分界因此更模糊：同一个 HTTP 端点既可以转发单个连接，也可以承载 IP 隧道。',
    guideSlugs: ['vpn-vs-proxy'],
  },
  {
    id: 'rfc-9298-connect-udp', title: 'RFC 9298 定义在 HTTP 中代理 UDP', eventDate: '2022-08', category: 'industry',
    ...standard(9298),
    factSummary: '标准说明如何让 HTTP 客户端经由充当代理的 HTTP 服务器建立 UDP 隧道，类似 CONNECT 方法对 TCP 的作用。',
    guideSlugs: ['how-proxy-requests-work'],
  },
  {
    id: 'rfc-9110-http', title: 'RFC 9110 统一 HTTP 语义，明确代理、网关与隧道的定义', eventDate: '2022-06', category: 'industry',
    ...standard(9110),
    factSummary: 'HTTP 语义标准取代 RFC 7231 等多份旧文档，其中规定了代理、网关和隧道三类中间节点。',
    guideSlugs: ['how-proxy-requests-work'],
  },
  {
    id: 'rfc-9000-quic', title: 'QUIC 传输协议成为 RFC 9000', eventDate: '2021-05', category: 'industry',
    ...standard(9000),
    factSummary: '标准定义了基于 UDP 的多路复用加密传输协议 QUIC。Hysteria 等代理协议以 QUIC 为基础。',
  },
  {
    id: 'linux-5-6-wireguard', title: 'WireGuard 随 Linux 5.6 进入内核主线', eventDate: '2020-03-29', precision: 'day', category: 'industry',
    sourceName: 'Kernel Newbies：Linux 5.6', sourceUrl: 'https://kernelnewbies.org/Linux_5.6', sourceType: '可核实公告', reviewedAt: R,
    factSummary: 'Linux 5.6 于 2020 年 3 月 29 日发布，加入 WireGuard VPN 实现。',
    guideSlugs: ['vpn-vs-proxy'],
  },
  {
    id: 'rfc-8446-tls13', title: 'TLS 1.3 成为 RFC 8446', eventDate: '2018-08', category: 'security',
    ...standard(8446),
    factSummary: '传输层安全协议 1.3 版发布，目标是防止窃听、篡改和消息伪造，并取代 TLS 1.2（RFC 5246）。',
  },
  {
    id: 'rfc-1928-socks5', title: 'SOCKS5 成为 RFC 1928', eventDate: '1996-03', category: 'industry',
    ...standard(1928),
    factSummary: 'SOCKS 协议第 5 版以标准轨文档发布，此后长期作为通用代理接口使用。',
    guideSlugs: ['how-proxy-requests-work'],
  },
];

export const sortedEvents = [...events].sort((a, b) => b.eventDate.localeCompare(a.eventDate));
export const eventYear = (e: ChronicleEvent) => e.eventDate.slice(0, 4);
/** 只有记录足够多、且写有年度综述的年份才生成独立页面 */
export const YEAR_PAGES = ['2026'];
