# 验收报告

日期：2026-12-29。测试对象是本地构建的 `dist/`。网站没有部署，没有修改 DNS，也没有向 Bing 或 IndexNow 提交任何内容。

## 1. 交付内容

- 框架：Astro 7.5.3，静态输出，无后端。运行时依赖还有 sharp（图片）、subset-font 与 Noto Serif SC（标题字体）；开发依赖有 TypeScript、playwright-core、axe-core。
- 54 个页面：20 家品牌档案、7 个专题、8 篇指南、6 篇资讯、2026 年度综述，以及首页、列表、对比、方法、声明、更新记录、搜索和 404。
- 路由与关键词对应关系见 [seo-audit.md](seo-audit.md)，资料问题见 [source-audit.md](source-audit.md)。

## 2. 命令与结果

| 命令 | 结果 |
|---|---|
| `npm run build` | 退出码 0。数据校验通过：20 家品牌、157 个套餐、22 条事件、8 份测试记录。页面审计 0 错误、0 提醒 |
| `npx tsc --noEmit` | 退出码 0。只覆盖 `.ts` 文件，不检查 `.astro` 模板中的类型 |
| `npm run check:links` | 退出码 0。62 个外部链接全部可访问，20 个推广链接有意跳过 |
| `npm run test:browser` | 退出码 0。61 项测试，61 项通过 |
| `npm run indexnow` | 只运行预览，没有提交 |

## 3. 浏览器测试覆盖

使用本机 Chrome。逐项结果在 [browser-test.json](browser-test.json)。

- **布局**：53 页（52 个可索引页与搜索页），在 375、390、768、1440 px 下没有横向溢出和控制台错误。
- **无障碍**：axe-core 检查 16 个代表页面，在 375 与 1440 px 下没有 WCAG 2.x A/AA 自动检测问题。自动检测不能代替读屏软件的人工测试。
- **导航与键盘**：移动菜单展开、Esc 关闭并还原焦点；首个 Tab 是跳转链接；FAQ 可用键盘展开。
- **品牌库**：搜索、平台、价格筛选，网址同步与恢复，按价格排序不置顶精选，空结果与重置。
- **对比**：默认 3 家、最多 4 家、最少 2 家，网址可分享，移动端首列固定。
- **时间轴**：类别筛选隐藏空年份并更新计数，年份锚点定位，滚动联动。
- **降级**：减少动态效果时没有过渡；禁用 JavaScript 时品牌、导航与事件仍可用。
- **其他**：站内搜索有结果和空状态，不产生外部请求；未知地址返回 404。

## 4. 实验室性能

移动端 390 px，CPU 降速 4 倍，网络 1.6 Mbps、RTT 150 ms，每页 3 次。LCP 取中位数，CLS 与交互耗时取最大值。

| 页面 | LCP | CLS | 最慢交互 | 传输量 |
|---|---|---|---|---|
| `/` | 1424 ms | 0 | 88 ms | 171 KB |
| `/airports/` | 812 ms | 0 | 88 ms | 159 KB |
| `/airports/lingdongyun/` | 1256 ms | 0 | 56 ms | 156 KB |
| `/chronicle/` | 1156 ms | 0 | 56 ms | 156 KB |
| `/proxy/` | 1080 ms | 0 | 56 ms | 155 KB |
| `/compare/` | 784 ms | 0 | 56 ms | 158 KB |

目标是 LCP ≤ 2500 ms、CLS ≤ 0.1、交互 ≤ 200 ms。这些是本机模拟结果，不是真实用户数据。交互耗时只包含菜单与筛选两种操作，不等于正式的 INP。

## 5. 截图

桌面首页首屏：

![桌面首页](screenshots/home-desktop.png)

品牌资料库：

![品牌资料库](screenshots/airports-desktop.png)

年度时间轴：

![年度时间轴](screenshots/chronicle-desktop.png)

品牌详情：

![品牌详情](screenshots/brand-desktop.png)

品牌对比：

![品牌对比](screenshots/compare-desktop.png)

代理知识专题：

![代理知识专题](screenshots/proxy-desktop.png)

移动端首页与时间轴：

![移动首页](screenshots/home-mobile.png) ![移动时间轴](screenshots/chronicle-mobile.png)

其余截图在 [screenshots](screenshots/) 目录。

## 6. 未完成与未验证

- 没有部署，所以 Cloudflare 的响应头、HTTPS 跳转、`www` 跳转和线上 404 都没有实测。
- 没有检查推广链接能否打开，避免产生虚假点击。
- 没有在 Safari、Firefox 和真实手机上测试。
- 只在 Node 26.13.0 上构建过。
- 站长需要确认和补充的信息，见 [source-audit.md](source-audit.md) 第 1 节与 [README](../README.md) 的待办清单。
