---
title: sing-box 1.14.0：代理平台开始接入传统 VPN 协议
description: 2026 年 8 月 31 日发布的 sing-box 1.14.0 加入 OpenVPN、OpenConnect 与桌面客户端，iOS 应用重新上架。升级前要检查的旧 DNS 配置也在这里说明。
eventDate: 2026-08-31
published: 2026-12-29
category: release
eventId: sing-box-1-14-0
sources:
  - { name: 'sing-box v1.14.0 发布页', url: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.0' }
  - { name: 'sing-box v1.12.0 发布页（弃用预告）', url: 'https://github.com/SagerNet/sing-box/releases/tag/v1.12.0' }
---

sing-box 在 2026 年 8 月 31 日（UTC）发布 1.14.0。对普通用户影响最大的有三项：可以在同一个客户端里使用 OpenVPN 与 OpenConnect，官方提供 Windows 和 Linux 桌面客户端，iOS 应用重新上架。

## 发布说明写了什么

- 新增 OpenVPN 客户端与服务端，说明称兼容标准 OpenVPN 的客户端和服务端。
- 新增 OpenConnect 客户端，列出的兼容对象包括 Cisco AnyConnect、GlobalProtect、Fortinet 等企业 VPN。
- 新增 Snell 协议支持。
- iOS 与 tvOS 应用以 sing-box MT 的名称回到 App Store。旧版 sing-box VT 的用户需要安装新应用。macOS 版本不再通过 Mac App Store 提供，改用独立安装包。
- 移除此前宣布弃用的功能，并停止支持 Go 1.24。

## 升级前先看旧配置

早在 2025 年 8 月的 1.12.0 说明中，项目就写明旧 DNS 服务器格式的兼容会在 1.14.0 移除。如果你的配置是一年前写的，或者由服务商的旧模板生成，升级前应先备份，再对照官方迁移文档检查 DNS 部分。

使用服务商订阅的用户，可以先更新订阅再升级客户端。服务商的模板没有跟进时，暂时留在旧版本更稳妥。

## 这意味着什么

以下是编辑判断。过去连接公司内网和日常代理往往需要两个软件，它们还会争用系统的 VPN 接口。一个平台同时支持两类协议之后，可以用一套规则决定哪些流量去公司、哪些走代理。这对需要两者并用的人是实际的便利。

不过，企业 VPN 通常有合规要求。单位若指定了客户端，不应自行改用第三方软件连接。协议兼容，不代表管理员允许。
