---
title: ECH 成为 RFC 9849：它隐藏什么，又不隐藏什么
description: TLS Encrypted Client Hello 于 2026 年 3 月以 RFC 9849 发布。本文说明它加密了握手中的哪一部分，以及为什么它不能替代代理或 VPN。
eventDate: 2026-03
published: 2026-12-29
category: security
eventId: rfc-9849-ech
sources:
  - { name: 'RFC 9849：TLS Encrypted Client Hello', url: 'https://www.rfc-editor.org/rfc/rfc9849.html' }
  - { name: 'RFC 8446：TLS 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446.html' }
---

2026 年 3 月，IETF 将 TLS Encrypted Client Hello（简称 ECH）作为 RFC 9849 发布，属于标准轨文档。它规定了如何用服务器的公钥加密 ClientHello，也就是 TLS 握手的第一条消息。

## 它补上了哪个缺口

使用 HTTPS 时，网页内容是加密的，但握手开始时，客户端需要告诉服务器自己要访问哪个域名。这个字段叫 SNI，在没有 ECH 的情况下以明文发送，因此网络中的观察者能看到你访问的网站名称，看不到具体页面。

ECH 把包含真实域名的那部分 ClientHello 加密，外层只保留一个公共名称。对观察者来说，许多网站看起来都在访问同一个服务提供者。

## 它没有隐藏什么

- **IP 地址仍然可见。** 如果一个 IP 只托管一个网站，看到地址就等于知道域名。ECH 在大型 CDN 后面才有明显效果。
- **DNS 查询是另一回事。** 如果域名查询仍使用明文 DNS，访问目标会从那里泄露，需要配合加密 DNS。
- **网站看到的来源没有变化。** 你的 IP 地址照常显示给网站。

所以 ECH 减少的是路径上旁观者获得的信息，不改变访问出口。它与代理、VPN 解决的问题不同，不能互相替代。

## 普通用户需要做什么

以下是编辑判断。目前不需要专门操作。标准定稿之后，还要看浏览器、网站和 DNS 服务是否同时启用。保持浏览器更新，有需要时开启浏览器自带的加密 DNS，就已经做完能做的部分。

看到宣称「装了某工具就能启用 ECH，从此无法被追踪」的宣传，可以直接忽略。它需要网站一侧配合，单方面安装软件无法对所有网站生效。

想了解各个角色分别能看到哪些信息，可以参考[《一条网络请求如何经过代理服务器》](/guides/how-proxy-requests-work/)中的对照表。
