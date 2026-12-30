---
title: Windows、macOS、Android、iOS 怎么比较代理工具？
shortTitle: 按系统比较代理工具
description: 先看配置格式，再看系统版本和维护状态。本文按四个平台说明可选的代理客户端、获取渠道和容易踩的坑，并解释预发布版本该不该装。
category: VPN 与工具
question: 同一份订阅，换个系统该用哪个客户端？
order: 7
published: 2026-12-29
topic: { href: /proxy-tools/, label: 代理工具指南 }
sources:
  - { name: 'Clash Verge Rev 项目页', url: 'https://github.com/clash-verge-rev/clash-verge-rev' }
  - { name: 'v2rayN 发布页', url: 'https://github.com/2dust/v2rayN/releases' }
  - { name: 'Clash Meta for Android 项目页', url: 'https://github.com/MetaCubeX/ClashMetaForAndroid' }
  - { name: 'sing-box 1.14.0 发布说明', url: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.0' }
  - { name: 'Shadowrocket App Store 页面', url: 'https://apps.apple.com/us/app/shadowrocket/id932747118' }
---

比较代理工具时，第一个要问的不是哪个好看、哪个功能多，而是它能不能读懂你手里的订阅。配置格式对不上，后面的比较都没有意义。

## 先分清三种配置格式

- **Clash 格式**：YAML 文件，包含节点、代理组和规则。Clash Verge Rev、FlClash、Clash Meta for Android、Stash 使用它。
- **通用节点链接**：形如 `ss://`、`vless://`、`trojan://` 的一组链接，只描述节点，不带规则。v2rayN、v2rayNG、Shadowrocket 常用这种方式导入。
- **sing-box 格式**：JSON 文件，由 sing-box 官方客户端使用，与 Clash 的 YAML 不通用。

很多服务商会按客户端返回不同格式。领取订阅时说明自己用的是哪个软件，能省掉一半的麻烦。

## Windows

新手可以从 Clash Verge Rev 开始，界面为中文，发布页标明不支持 Windows 7。习惯通用节点链接、需要切换 Xray 与 sing-box 内核的用户，可以看 v2rayN。

安装前确认下载自 GitHub 发布页。Windows 上常见的问题是两个代理软件同时运行，互相改写系统代理设置。换软件之前，先在旧软件里关闭系统代理再退出。

## macOS

Clash Verge Rev 与 FlClash 都提供 macOS 版本。下载时要分清 Apple 芯片和 Intel 芯片，两者安装包不同。愿意付费的用户可以看 Stash 的 Mac 版，它采用单独授权。

开启 TUN 模式需要系统授权。关闭客户端后如果断网，到「系统设置 → 网络」检查代理和 DNS 是否已恢复。Clash Verge Rev 2.6.0 的发布说明里就包含一项 macOS TUN 模式下 DNS 未恢复的修复，旧版本用户值得更新。

## Android

Clash Meta for Android 要求 Android 5.0 以上，项目建议 7.0 以上。FlClash 在手机和电脑上界面一致，适合多平台使用者。v2rayNG 适合通用节点链接。

Android 的电池优化会在后台关闭代理应用，表现为锁屏一段时间后断线。把客户端加入电池优化的例外名单，多数情况下可以解决。另外，系统同一时间只允许一个 VPN 类应用工作，启用新的会断开旧的。

## iOS

iPhone 上的选择受 App Store 地区限制，不少代理应用在中国大陆区无法下载。Shadowrocket 在美区标价 $2.99，Stash 标价 $5.99，两者都是付费下载的应用。sing-box 的 iOS 应用在 2026 年 8 月以 sing-box MT 的名称重新上架，旧应用的用户需要另行安装。

不要购买共享 Apple ID 来下载应用。登录陌生账号后，对方可能通过「查找」功能锁定你的设备。正确做法是使用自己注册的其他地区账号，只在 App Store 中登录，不要登录 iCloud。

## 要不要安装预发布版本

GitHub 的「Pre-release」标记表示作者认为它还在测试。v2rayN 近期的 8.0 版本就带有这个标记。日常使用的设备应优先选择标为 Latest 的版本，只有当预发布版修复了你正遇到的问题时才值得尝试，并且先备份配置。

判断项目是否还在维护，看三处：最近一次正式发布的日期、仓库是否显示已归档、近期问题有没有人处理。长时间没有更新的客户端，往往不支持新协议，也得不到安全修复。

## 一个简单的决定顺序

1. 问清楚订阅提供哪种格式。
2. 从[代理工具目录](/proxy-tools/)中筛选支持该格式和系统的软件。
3. 检查系统版本要求与维护状态。
4. 从项目页或官方应用商店下载。
5. 导入订阅，用一个节点测试正常后，再调整规则和 TUN 等进阶设置。

客户端和节点服务可以分开更换。对机场不满意时，不必换软件；软件有问题时，也不必换机场。
