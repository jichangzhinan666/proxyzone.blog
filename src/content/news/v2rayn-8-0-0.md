---
title: v2rayN 8.0.0：加入 WebUI，正式版标记仍需留意
description: v2rayN 8.0.0 于 2026 年 11 月 21 日发布，新增 WebUI、无头 WebAPI 与 AOT 构建。本文说明三类安装包的差别，以及近期 8.0 版本仍标为预发布的含义。
eventDate: 2026-11-21
published: 2026-12-29
category: release
eventId: v2rayn-8-0-0
sources:
  - { name: 'v2rayN 8.0.0 发布页', url: 'https://github.com/2dust/v2rayN/releases/tag/8.0.0' }
  - { name: 'v2rayN 7.0.0 发布页', url: 'https://github.com/2dust/v2rayN/releases/tag/7.0.0' }
  - { name: 'v2rayN 全部发布', url: 'https://github.com/2dust/v2rayN/releases' }
---

v2rayN 在 2026 年 11 月 21 日（UTC）发布 8.0.0。距离 2024 年 10 月的 7.0.0 约两年，那一版开始提供 Linux 构建，这一版则让程序可以在没有图形界面的机器上运行。

## 主要变化

- **WebUI 与无头 WebAPI。** 可以在服务器或小主机上运行，再用浏览器管理。
- **原生 AOT 构建。** 发布文件名中带有 aot 的是这一类，属于提前编译的原生程序。
- **订阅域名预解析。** 可以按设置把订阅中的服务器域名解析为 IP。
- **MASQUE 支持与 XDRIVE 传输。**
- Windows 的 WPF 项目更名为 v2rayN.Windows。

## 使用 WebUI 前先锁好入口

以下是编辑判断。能通过网页管理，意味着别人也可能通过网页管理。启用前应确认监听地址只限本机或可信的局域网，设置访问凭证，不要把端口直接暴露到公网。具体配置以项目的 WebAPI / WebUI 指南为准。

域名预解析也要按情况使用。它能减少每次连接时的 DNS 查询，但服务商更换 IP 后，旧的解析结果会导致节点失效，更新订阅后重新解析即可。

## 现在该不该升级

查看发布列表时，8.0.2 到 8.0.7 都带有「Pre-release」标记，最近的 8.0.7 发布于 2026 年 12 月 29 日。预发布表示作者还在收集问题，不代表不可用。

- 当前版本工作正常、只在一台电脑上使用：可以等到正式版标记出现。
- 需要 WebUI 或新协议：备份配置目录，在另一个文件夹中解压测试，不要直接覆盖。

下载时请从项目的 GitHub 发布页进入。Windows、macOS 与 Linux 的文件名相近，先看清系统和处理器架构。更多客户端的对比见[代理工具目录](/proxy-tools/)。
