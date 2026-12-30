---
title: Hysteria 2.14.0：ACL 规则改用表达式，旧语法暂时保留
description: Hysteria 于 2026 年 11 月 15 日发布 2.14.0，ACL 换成基于 expr 的引擎，可按用户分流，并修复旧语法端口范围错误。使用旧规则的服务端应检查端口设置。
eventDate: 2026-11-15
published: 2026-12-29
category: release
eventId: hysteria-2-14-0
sources:
  - { name: 'Hysteria 2.14.0 发布页', url: 'https://github.com/HyNetworks/hysteria/releases/tag/app/v2.14.0' }
  - { name: 'Hysteria 2.13.0 发布页', url: 'https://github.com/HyNetworks/hysteria/releases/tag/app/v2.13.0' }
---

Hysteria 在 2026 年 11 月 15 日（UTC）发布 2.14.0。主要变化集中在服务端的访问控制列表（ACL），只使用现成订阅的用户基本不受影响。

## 规则写法变了

新的 ACL 引擎基于 expr，规则以表达式编写，通过 `acl.rules` 或 `acl.rulesFile` 设置。除了目标地址和协议，还能依据客户端的验证 ID 与地址匹配。发布说明给出的例子是让不同用户走不同出站。

旧语法 `acl.file` 与 `acl.inline` 仍然可以使用，也可以混写进新规则，或者用 `hysteria acl translate` 转换。新增的 `hysteria acl test` 命令可以查看某个请求会命中哪条规则。

## 一个应当检查的修复

2.14.0 修复了旧语法中从 0 开始的端口范围会匹配所有端口的问题，例如 `udp/0-100`。如果服务端曾经用这种写法限制端口，升级前后的实际行为会不同：

- 用它**放行**端口的，过去放行的范围比预期更大。
- 用它**阻止**端口的，过去可能把其他端口也一并阻止。

自建服务端的管理员应搜索配置中的 `0-`，逐条确认意图，再用测试命令验证。

## 其他改动

说明称 UDP 转发的单包开销降低，小包上传的每秒包数提升约 30%。这是项目自己的测试结果，实际收益取决于服务器和网络条件。底层 quic-go 更新到 v0.65.0。

上一个版本 2.13.0 修复了对现代浏览器 QUIC 流量的嗅探问题，并移除 TUN 的 `route.strict` 选项。跨版本升级时，两份说明都应读完。

## 对选购服务的意义

以下是编辑判断。普通用户不需要为此更换服务。如果服务商使用 Hysteria2 协议，保持客户端更新即可。看到「支持最新 Hysteria」的宣传，也不等于线路更好，协议版本与线路质量是两回事。
