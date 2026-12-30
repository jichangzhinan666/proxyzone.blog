<!-- 本文件由 scripts/build-readme.mjs 生成，修改内容后运行 npm run readme -->

# 代理专区 ProxyZone

**网络代理资讯、机场推荐与年度观察。** 整理 20 家机场的套餐价格、流量规则、客户端与退款条件，也解释代理、VPN、Clash 与节点各自负责什么。

[网站首页](https://proxyzone.blog/) ｜ [机场推荐](https://proxyzone.blog/airports/) ｜ [套餐对比](https://proxyzone.blog/compare/) ｜ [网络代理资讯](https://proxyzone.blog/news/) ｜ [知识百科](https://proxyzone.blog/guides/) ｜ [作者编辑](https://proxyzone.blog/author/)

> [!IMPORTANT]
> **推广说明：** 本页列出的品牌与本站均为推广合作关系，「前往购买」和「前往某品牌」都是推广链接，通过它们购买后，本站可能获得佣金。编辑精选的名单与顺序由人工指定，不是测试名次。详见[推广关系声明](https://proxyzone.blog/disclosure/)。

## 目录

- [网络代理资讯](#网络代理资讯)
- [机场推荐：编辑精选](#机场推荐编辑精选)
- [更多机场品牌](#更多机场品牌)
- [选购与使用指南](#选购与使用指南)
- [关于作者](#关于作者)

## 网络代理资讯

| 日期 | 资讯 | 内容 |
| --- | --- | --- |
| 2026 年 12 月 15 日 | [Clash Verge Rev 2.6.0：修复全局模式未走代理，订阅下载设上限](https://proxyzone.blog/news/clash-verge-rev-2-6-0/) | Clash Verge Rev v2.6.0 于 2026 年 12 月 15 日发布，内核为 mihomo v1.19.35。整理全局模式、订阅大小、REALITY short-id 与 macOS DNS 等影响日常使用的修复。 |
| 2026 年 11 月 21 日 | [v2rayN 8.0.0：加入 WebUI，正式版标记仍需留意](https://proxyzone.blog/news/v2rayn-8-0-0/) | v2rayN 8.0.0 于 2026 年 11 月 21 日发布，新增 WebUI、无头 WebAPI 与 AOT 构建。本文说明三类安装包的差别，以及近期 8.0 版本仍标为预发布的含义。 |
| 2026 年 11 月 15 日 | [Hysteria 2.14.0：ACL 规则改用表达式，旧语法暂时保留](https://proxyzone.blog/news/hysteria-2-14-0/) | Hysteria 于 2026 年 11 月 15 日发布 2.14.0，ACL 换成基于 expr 的引擎，可按用户分流，并修复旧语法端口范围错误。使用旧规则的服务端应检查端口设置。 |
| 2026 年 8 月 31 日 | [sing-box 1.14.0：代理平台开始接入传统 VPN 协议](https://proxyzone.blog/news/sing-box-1-14-0/) | 2026 年 8 月 31 日发布的 sing-box 1.14.0 加入 OpenVPN、OpenConnect 与桌面客户端，iOS 应用重新上架。升级前要检查的旧 DNS 配置也在这里说明。 |
| 2026 年 3 月 | [ECH 成为 RFC 9849：它隐藏什么，又不隐藏什么](https://proxyzone.blog/news/rfc-9849-ech/) | TLS Encrypted Client Hello 于 2026 年 3 月以 RFC 9849 发布。本文说明它加密了握手中的哪一部分，以及为什么它不能替代代理或 VPN。 |
| 2026 年 2 月 11 日 | [OpenVPN 2.7.0 发布：Windows 驱动更换，服务端可同时监听多个端口](https://proxyzone.blog/news/openvpn-2-7-0/) | OpenVPN 2.7.0 于 2026 年 2 月 11 日发布，移除 wintun 支持并默认使用 win-dco。本文整理 Windows 用户与自建服务端升级时要注意的变化。 |

**近期其他动态**

- 2026 年 12 月 24 日：mihomo 发布 v1.19.36，加入 Naive 入站与出站（[MetaCubeX/mihomo 发布页](https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.36)）
- 2026 年 12 月 20 日：FlClash 发布 v0.9.7，缺失代理的配置不再静默回退（[concord-net/FlClash 发布页](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)）
- 2026 年 10 月 5 日：Hysteria 发布 2.13.0，修复现代浏览器的 QUIC 嗅探（[Hysteria 发布页](https://github.com/HyNetworks/hysteria/releases/tag/app/v2.13.0)）
- 2026 年 5 月 19 日：Clash Verge Rev 发布 v2.5.0，新增订阅二维码分享与后台更新（[Clash Verge Rev 发布页](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.5.0)）

全部 22 条带来源的记录见[年度观察](https://proxyzone.blog/chronicle/)。

## 机场推荐：编辑精选

价格为实际付款额，核对于 2026 年 12 月 9 日至 2026 年 12 月 13 日，以品牌结算页为准。线路、节点数等为品牌资料标注，本站没有逐项验证。

### 1. 灵动云

灵动云按流量分出拂风、驭浪、破晓、凌霄四档，每月 100 GB 到 1500 GB，线路标注为 IEPL 专线加 BGP 智能调度。年付的穿云是另一款小包，走 IPLC 专线，每月 70 GB，不能当成月付套餐的打折版。节点集中在港、台、日、新、美五地。资料写明可以申请退款，条件要看平台指引。

| 套餐 | 流量 | 月付 | 季付 | 年付 |
| --- | --- | --- | --- | --- |
| 拂风 | 100 GB/月 | ¥20 | ¥57 | ¥204 |
| 驭浪 | 300 GB/月 | ¥50 | ¥142.5 | ¥510 |
| 破晓 | 700 GB/月 | ¥100 | ¥285 | ¥1020 |
| 凌霄 | 1500 GB/月 | ¥180 | ¥513 | ¥1836 |
| 穿云（IPLC 专线） | 70 GB/月 | 无 | 无 | ¥99 |

- **线路与协议：** IEPL 专线 + BGP 智能调度，穿云套餐为 IPLC 专线；Shadowsocks
- **节点：** 香港 20、台湾 10、日本 10、新加坡 10、美国 10
- **客户端：** Windows、macOS、Android、iOS
- **优惠码：** **ld888**（首位是小写字母 L）（8 折）；适用于拂风、驭浪、破晓、凌霄四档周期套餐（含长周期）；不适用于穿云、不限时流量包、至尊私人定制
- **付款：** 支付宝、USDT；微信支付需联系客服咨询
- **退款：** 可申请退款与升级补差价，具体条件以平台指引为准
- **购买前留意：** 订阅链接不在用户中心显示，要用 Clash 得先找客服领取。没有免费试用，退款的具体条件没有列出。

**[前往灵动云（推广链接）](https://varnexa.lingdongaff.com/#/?code=LUCcoYub)** ｜ [查看完整档案](https://proxyzone.blog/airports/lingdongyun/)

### 2. 暮光加速

暮光加速又称暮光网络，线路为 BGP 智能路由接入、IPLC 专线出口，协议是 VLESS。四档流量依次为每月 120、300、700、1500 GB，每档都能按月、季、半年或年付款。用量超过 100 GB 且比较稳定的人更容易选到合适的档位；用得少，可以看每月 70 GB 的年付轻量版。

| 套餐 | 流量 | 月付 | 季付 | 年付 |
| --- | --- | --- | --- | --- |
| 基础版 | 120 GB/月 | ¥20 | ¥57 | ¥204 |
| 标准版 | 300 GB/月 | ¥40 | ¥114 | ¥408 |
| 旗舰版 | 700 GB/月 | ¥100 | ¥285 | ¥1020 |
| 至尊版 | 1500 GB/月 | ¥180 | ¥513 | ¥1836 |
| 年付轻量版 | 70 GB/月 | 无 | 无 | ¥109 |

- **线路与协议：** BGP 智能路由 + IPLC 专线出口；VLESS
- **节点：** 香港 20、台湾 10、日本 10、新加坡 10、美国 10
- **客户端：** Windows、macOS、Android、iOS
- **优惠码：** **mm88**（8 折）；适用于周期套餐；不适用于年付轻量版
- **付款：** 支付宝；微信、USDT 需联系客服
- **退款：** 提供退款，具体条件请先询问客服
- **购买前留意：** 微信和 USDT 付款要先联系客服。台湾 10 个节点在站长提供的延迟快照中全部超时，常用台湾的人应先月付确认。

**[前往暮光加速（推广链接）](https://varnexa.twilightaff.com/#/?code=J541nwG0)** ｜ [查看完整档案](https://proxyzone.blog/airports/muguang/)

### 3. 微风网络

微风网络成立于 2023 年，乘风、破风、御风三档只差流量，分别是每月 200、500、1200 GB。入门档月付 ¥25，是本站收录的同价月付里流量最多的一款。节点以香港和日本为主，各 14 个，台湾只有 5 个。所有设备共用一份流量。资料写明不支持退款，也没有试用，首单宜控制在一个月。

| 套餐 | 流量 | 月付 | 季付 | 年付 |
| --- | --- | --- | --- | --- |
| 乘风（Riding） | 200 GB/月 | ¥25 | ¥67 | ¥240 |
| 破风（Breaking） | 500 GB/月 | ¥55 | ¥148 | ¥528 |
| 御风（Mastery） | 1200 GB/月 | ¥125 | ¥337 | ¥998 |
| 清风（Breeze） | 60 GB/月 | 无 | 无 | ¥99 |

- **线路与协议：** 全 IPLC 专线；VLESS
- **节点：** 香港 14、日本 14、新加坡 10、美国 10、台湾 5
- **客户端：** Windows、macOS、Android、iOS
- **优惠码：** **weifeng90**（9 折）；适用于乘风、破风、御风；不适用于清风、微风·不限时、信风·不限时、长风·不限时
- **付款：** 支付宝、微信、USDT
- **退款：** 不支持退款
- **购买前留意：** 不支持退款，不宜第一单就买年付。台湾只有 5 个节点，常用台湾的人选择较少。

**[前往微风网络（推广链接）](https://edp01.breezenetaff.com/#/?code=ERPDWCI0)** ｜ [查看完整档案](https://proxyzone.blog/airports/breezenet/)

## 更多机场品牌

按资料导入顺序排列，不代表名次。点品牌名可查看完整套餐、线路和客服信息。

| 品牌 | 最低月付 | 最低年付总额 | 优惠码 | 退款 | 推广链接 |
| --- | --- | --- | --- | --- | --- |
| [飞猫云](https://proxyzone.blog/airports/flycat/) | ¥25，150 GB/月 | ¥84，50 GB/月 | **flycat888** | 需先问客服 | [前往购买](https://flycat1.flycatvipaff.cc/#/?code=Sy0560Tc) |
| [大佬云](https://proxyzone.blog/airports/dalaoyun/) | ¥19.99，120 GB/月 | ¥96，60 GB/月 | **dly888** | 需先问客服 | [前往购买](https://a01vipaff.dalaoyunaff.com/#/?code=VNBNRLZL) |
| [飞V](https://proxyzone.blog/airports/flyv/) | ¥25，150 GB/月 | ¥99，65 GB/月 | **fly20** | 需先问客服 | [前往购买](https://varnexa.flyvaff.com/#/?code=RQu8TVtE) |
| [浪网](https://proxyzone.blog/airports/wavenet/) | ¥30，150 GB/月 | ¥119，80 GB/月 | **lw888**（首位是小写字母 L） | 需先问客服 | [前往购买](https://varnexa.wavenetaff.com/#/?code=auP9Tve0) |
| [隐形人](https://proxyzone.blog/airports/yinxingren/) | ¥24，144 GB/月 | ¥109，80 GB/月 | **yxr888** | 写明可申请 | [前往购买](https://varnexa.invisibleaff.com/#/?code=EK3xs9ZO) |
| [梯子云](https://proxyzone.blog/airports/tiziyun/) | ¥25，125 GB/月 | ¥89，60 GB/月 | **tzy888** | 需先问客服 | [前往购买](https://tiziy01.ladderaff.com/#/?code=LGBPYVFE) |
| [无忧连接](https://proxyzone.blog/airports/wuyoulink/) | ¥25，160 GB/月 | ¥79，50 GB/月 | **wuyou666** | 需先问客服 | [前往购买](https://wep01.worryfreeaff.com/#/?code=FCliUHlf) |
| [Firefly](https://proxyzone.blog/airports/firefly/) | ¥25，150 GB/月 | ¥96，60 GB/月 | **firefly** | 需先问客服 | [前往购买](https://vip02.fireflyaff.com/#/?code=xoDD1QBg) |
| [全球云](https://proxyzone.blog/airports/quanqiuyun/) | ¥20，120 GB/月 | ¥99，59 GB/月 | **qq88** | 需先问客服 | [前往购买](https://n3oplhjnm.quanqiugttt1.club/#/?code=dNDKX0yU) |
| [唯兔云](https://proxyzone.blog/airports/onlyrabbit/) | ¥19.9，150 GB/月 | ¥79.9，45 GB/月 | **rabbit** | 需先问客服 | [前往购买](https://fast.v2yunvipaff.com/#/?code=j6Rl9xQZ) |
| [灵猫网络](https://proxyzone.blog/airports/civetnet/) | ¥25，150 GB/月 | ¥85，45 GB/月 | **lingmao** | 需先问客服 | [前往购买](https://vip02.civetaff.com/#/?code=V5tYYZpW) |
| [跨界云](https://proxyzone.blog/airports/kuajieyun/) | ¥20，120 GB/月 | ¥96，60 GB/月 | **kuajie** | 需先问客服 | [前往购买](https://vip02.kuajieaff.com/#/?code=RRYaGiux) |
| [闪跃](https://proxyzone.blog/airports/flashleap/) | ¥24，150 GB/月 | ¥96，60 GB/月 | **shanyue** | 需先问客服 | [前往购买](https://vip02.flashleapaff.com/#/?code=lD8lLXqy) |
| [Sogo云](https://proxyzone.blog/airports/sogoyun/) | ¥25，150 GB/月 | ¥98，60 GB/月 | **SOGO10000** | 不支持 | [前往购买](https://wzjc.sogoyunaff.cc/#/?code=NVvbkIIM) |
| [星岛梦](https://proxyzone.blog/airports/stardream/) | ¥25，150 GB/月 | ¥96，60 GB/月 | **nmw888** | 需先问客服 | [前往购买](https://vip05.xdmaffvip.com/#/?code=hwCvKvoe) |
| [光速云](https://proxyzone.blog/airports/lightspeed/) | ¥25，168 GB/月 | ¥99，69 GB/月 | **AMM** | 需先问客服 | [前往购买](https://eszqd.guangzssytt.cyou/#/?code=nnRRD56A) |
| [神行加速](https://proxyzone.blog/airports/shenxing/) | ¥19.88，100 GB/月 | ¥96，60 GB/月 | **sx0077** | 需先问客服 | [前往购买](https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs) |

优惠码大多只适用于部分套餐或新用户，资料没有注明有效期，付款前请在结算页确认折扣生效。需要并排比较，可以使用[套餐对比](https://proxyzone.blog/compare/)。

## 选购与使用指南

- [一条网络请求如何经过代理服务器？从浏览器讲清转发路径](https://proxyzone.blog/guides/how-proxy-requests-work/)
- [代理和 VPN 有哪些不同？从流量范围、加密与隐私看选择](https://proxyzone.blog/guides/vpn-vs-proxy/)
- [机场套餐怎么选：实际付款、流量刷新、兼容性与售后](https://proxyzone.blog/guides/choose-proxy-service/)
- [Clash、机场和订阅链接分别是什么？新手常见的概念混淆](https://proxyzone.blog/guides/clash-client-and-subscription/)
- [机场节点的延迟、带宽与稳定性如何理解？](https://proxyzone.blog/guides/latency-throughput-stability/)
- [看到免费节点时，先检查这几个来源与隐私问题](https://proxyzone.blog/guides/free-node-source-check/)
- [Windows、macOS、Android、iOS 怎么比较代理工具？](https://proxyzone.blog/guides/proxy-tools-by-platform/)
- [如何阅读网络代理行业动态：区分项目发布、品牌公告和独立记录](https://proxyzone.blog/guides/reading-proxy-industry-archives/)

第一次购买某个品牌，建议从月付开始，确认常用网站、设备和晚间使用都没有问题，再考虑更长的周期。

## 关于作者

**啊旺**，ProxyZone 内容编辑。来自中国的网络代理顾问，从业 5 年，创立代理专区并担任内容编辑，负责整理机场品牌资料、网络代理资讯和客户端指南。经历与编辑原则见[作者编辑](https://proxyzone.blog/author/)。

## 使用说明

- 本站不提供代理、VPN 或节点服务，不发布免费节点和订阅链接，也不是 Clash 或所列品牌的官方网站。
- 文章使用 AI 工具辅助起草，事实依据列在各页的参考来源中。
- 使用网络工具请遵守所在地的法律法规。

网站使用 Astro 构建，本地运行、维护与部署方法见[开发说明](docs/development.md)。
