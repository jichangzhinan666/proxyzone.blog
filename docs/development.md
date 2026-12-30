# 开发说明

简体中文网络代理资讯、知识与品牌资料站，域名 [proxyzone.blog](https://proxyzone.blog/)。使用 Astro 生成静态页面，不需要数据库或后端。

## 启动与构建

开发与测试使用 Node 26.13.0（写在 `.node-version`）。

```powershell
npm install
```

```powershell
npm run dev
```

开发地址是 `http://localhost:4417/`。

| 命令 | 作用 |
|---|---|
| `npm run build` | 校验数据、生成页面、裁剪标题字体、审计产物；任何一步失败都会中止 |
| `npm run preview` | 预览 `dist/` |
| `npm run audit` | 只运行标题、canonical、站内链接、sitemap 等审计 |
| `npm run check:links` | 检查外部链接，跳过推广链接 |
| `npm run test:browser` | 用本机 Chrome 或 Edge 测试布局、无障碍、交互、性能并截图 |
| `npm run import:brands` | 从 `data/source/` 的 Markdown 重新生成品牌数据 |
| `npm run readme` | 用站内数据重新生成 GitHub 首页的 `README.md`，不要手改 |
| `npm run assets` | 重新生成首屏图、OG 图、图标与测速图 |
| `npm run indexnow` | 预览要提交给 IndexNow 的网址；加 `-- --send` 才会提交 |

`npm run build` 会读取 `dist/` 中的文字来裁剪字体。新增标题后要用它构建，不要只运行 `astro build`，否则标题会缺字。

## 目录

```
data/source/            资料原件副本
scripts/                导入、校验、审计、测试脚本
src/data/               品牌、编辑内容、测试记录、事件、工具、更新记录
src/content/            guides 指南，topics 专题，news 资讯
src/pages/              路由
src/components/         组件
src/lib/site.ts         站点名称、网址、联系邮箱、导航
src/data/author.ts      作者姓名、身份与简介（作者页正文在 src/pages/author.astro）
public/                 robots.txt、_headers、IndexNow 密钥、图片
docs/                   审计、测试结果与截图
```

## 日常维护

### 修改或新增品牌

1. 编辑 `data/source/brands-2026-12-23.md`，格式与现有品牌一致。文件改名时，同步修改 `scripts/import-brands.mjs` 和 `scripts/validate-data.mjs` 中的路径。
2. 运行 `npm run import:brands`。
3. 新品牌还要在 `src/data/editorial.ts` 填写关系、介绍、适合与不适合。
4. 在 `src/data/changelog.ts` 最前面加一条记录。
5. 运行 `npm run build`，再运行 `npm run readme` 更新 GitHub 首页。

核实日期只在真正重新核对后修改。

### 添加测速记录

把原图放进 `data/source/measurements/`，在 `scripts/build-assets.mjs` 登记，运行 `npm run assets`，再到 `src/data/measurements.ts` 填写数值、时间和局限。先遮盖截图中的账号、订阅链接和个人 IP。数据自相矛盾的图不要采用。

### 添加事件与资讯

- 事件写在 `src/data/events.ts`，必须有一手来源、事件日期和复核日期。
- 资讯在 `src/content/news/` 新建 Markdown，并把文件名写进对应事件的 `newsSlug`。
- 记录足够多并写了综述的年份，才新建 `src/pages/chronicle/年份.astro` 并加入 `YEAR_PAGES`。

### 修改文章

有实质修改时，在 frontmatter 加 `updated: 日期`，sitemap 的 lastmod 会跟着变。只改错别字不用加。

### 真实性检查

- [ ] 价格来自品牌结算页或官网，并记录核对日期
- [ ] 计算值写「约」，年付折算旁边有实际付款额
- [ ] 没有证据的字段写「待核实」
- [ ] 推荐语能对应到具体字段，没有「最快」「最稳」这类说法
- [ ] 商业关系有变化时，更新 `relation`、声明页和更新记录
- [ ] 来源能打开，事实与编辑判断分开写

## 部署到 Cloudflare Pages

1. 把项目推送到 Git 仓库。
2. 在 Cloudflare Pages 连接仓库，构建命令填 `npm run build`，输出目录填 `dist`，框架预设选 Astro。
3. 先检查 `*.pages.dev` 预览地址。`_headers` 已让预览域名返回 noindex。
4. 确认无误后，在 Pages 的自定义域名中添加 `proxyzone.blog`，并决定 `www` 是否跳转到主域名。
5. 上线后核对以下地址：

| 地址 | 应当看到 |
|---|---|
| `/robots.txt` | 包含 sitemap 地址 |
| `/sitemap.xml` | 53 个网址 |
| `/任意不存在的地址/` | 状态码 404 |
| `/search/` | 响应头含 `X-Robots-Tag: noindex` |
| `http://` 与 `www` 地址 | 一次跳转到 `https://proxyzone.blog/` |

实际上线日如果不是 2026-12-29，请同步修改 `src/lib/site.ts` 的 `published` 和各内容文件的 `published`。

## 上线后的 Bing 工作

提交网址只能帮助搜索引擎发现页面，不保证收录或排名。

**第 0 到 2 天**

- 在 Bing Webmaster Tools 添加网站并验证所有权。
- 提交 `https://proxyzone.blog/sitemap.xml`。
- 用 URL 检查工具查看首页、`/airports/`、`/proxy/`、`/chronicle/` 和一个品牌页。
- 确认密钥文件能在线上打开，再提交 IndexNow：

```powershell
npm run indexnow -- --send
```

**第 3 到 14 天**

- 查看抓取错误、重定向、noindex 与 canonical 报告。
- 核对 Bing 选择的规范网址是否与页面一致。
- 记录已出现展示的查询词，不要因为短期没有展示就批量改标题。

**第 15 到 30 天**

- 对照查询词与落地页，标题和内容不符的页面优先改正文。
- 有展示、点击少的页面，检查描述是否准确回答了问题。
- 重新核对品牌价格，修改后只提交变动过的网址：

```powershell
npm run indexnow -- --send /airports/lingdongyun/
```

IndexNow 密钥是公开的验证文件，不是 Bing 账户的 API 凭证。API 凭证不要放进仓库。

## 上线前待办

- [x] 商业关系：站长已确认全部品牌为推广合作（2026-12-29）
- [ ] 填写 `src/lib/site.ts` 的 `contactEmail`
- [ ] 补充 19 家品牌的官网地址，以及第 21 家品牌（如有）
- [ ] 逐一点开推广链接，确认能打开且归属正确
- [ ] 向提供者索取飞猫云测速原图

详细发现见 [source-audit.md](source-audit.md)，测试结果见 [acceptance-report.md](acceptance-report.md)。

## 品牌卡片

首页编辑精选和品牌库共用 `src/components/BrandCard.astro`（`variant="feature"` 或 `"library"`）。概况、适用需求、观察和核对项在 `src/data/profiles.ts`，派生字段在 `src/lib/card.ts`，价格与规则来自 `brands.generated.json`，不要在组件里另写。构建前的校验会检查概况长度、重复度，以及概况里的价格是否存在于套餐中。

验收截图：先运行 `npm run preview`，再运行 `node scripts/card-shots.mjs`，输出到 `audit/screenshots/`。
