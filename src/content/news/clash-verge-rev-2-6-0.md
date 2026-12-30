---
title: Clash Verge Rev 2.6.0：修复全局模式未走代理，订阅下载设上限
description: Clash Verge Rev v2.6.0 于 2026 年 12 月 15 日发布，内核为 mihomo v1.19.35。整理全局模式、订阅大小、REALITY short-id 与 macOS DNS 等影响日常使用的修复。
eventDate: 2026-12-15
published: 2026-12-29
category: release
eventId: clash-verge-rev-2-6-0
sources:
  - { name: 'Clash Verge Rev v2.6.0 发布页', url: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.6.0' }
  - { name: 'mihomo v1.19.35 发布页', url: 'https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.35' }
---

Clash Verge Rev 在 2026 年 12 月 15 日（UTC）发布 v2.6.0，内核升级到 mihomo v1.19.35。这是一次以修复为主的更新，其中几项正好对应新手常遇到的「明明开了却没用」。

## 值得知道的修复

**全局模式没有经过代理。** 旧版本中，全局模式可能默认停在 DIRECT 或 REJECT，流量因此没有走节点。新版会自动切换到第一个策略组。

**订阅过大占用内存。** 单次订阅下载现在限制为 4 MiB。绝大多数订阅远小于这个值。如果升级后某个订阅无法更新，可以检查它是否塞进了巨大的规则列表，并请服务商提供精简版本。

**REALITY 的 short-id 被误读。** 像 `1234e123` 这样没有加引号的值，过去会被当作数字，导致整份订阅无法启用。如果你曾因此手动修改过配置，升级后可以恢复原订阅。

**macOS 的 DNS 问题。** 修复 TUN 模式下原有 DNS 被清除、关闭后没有恢复的情况。使用 Mac 且经常「退出软件后断网」的用户，建议更新。

## 新增与调整

连接页面可以按 TCP / UDP 筛选，并能从连接详情直接添加规则。延迟测试在节点超时后会自动重测一次，减少网络波动造成的误报。因此升级后超时节点变少，不一定是线路变好了。

## 升级前后做什么

1. 在设置中备份，或复制配置目录。
2. 从 GitHub 发布页下载，注意 Windows 版本不支持 Windows 7。
3. 升级后更新一次订阅，检查全局组选中的节点。
4. 确认系统代理或 TUN 的开关状态与升级前一致。

## 关于发布页上的广告

该项目的发布说明里带有机场推广链接。这是开源项目常见的赞助方式，不代表开发者对相关服务做过测试或担保。选择服务时仍应按[自己的标准](/guides/choose-proxy-service/)判断。

截至 2026 年 12 月 24 日，mihomo 已经发布 v1.19.36，客户端内置的内核会比上游晚一些，一般不需要手动替换。
