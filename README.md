
# MyClash

基于 [mihomo](https://github.com/MetaCubeX/mihomo/tree/Alpha) 的配置与覆写脚本，提供全量版和精简版。

本仓库 fork 自 [AIsouler/MyClash](https://github.com/AIsouler/MyClash)。最初的动机是和女朋友 sakiki 打 Discord 电话，而上游精简版没有 Discord 分流，于是在其基础上补了 **Discord 分流**，随后又陆续追加 **Apple 分流**、**Anthropic 分流**、**学术资源分流**（Scholar 组）、**DNS 策略调整**（国内直连解析器改为 114 DNS 优先）与**地区调整**（保留新加坡、台湾，默认关闭地区自动选择子组），并加入 **自动化构建**与**测试套件**。上游文件保持原样，改动集中在 `overlay/`、`tools/`、`Test/`、`.github/`、`README.md`，以及自动生成的 `dist/Script.js`。

主要特性：

- 内置多种分流策略与地区策略
- 自动排除信息节点与无效地区节点
- 自动识别节点地区与倍率并分类，**按匹配结果动态生成地区策略组**
- 解决机场私有 DNS、hosts 导致节点域名无法解析的问题
- 重写 DNS 配置，无 DNS 泄露风险
- 支持 Bettbox 图形化配置管理

友情推荐：
[Bettbox](https://github.com/appshubcc/Bettbox) —— 一款轻量、省电、低内存占用的代理客户端。

**覆写脚本已适配 Bettbox，可通过图形界面自定义启用策略组及配置选项，获得更灵活的使用体验，具体效果请查看下方效果预览图。**

---

## 目录结构

| 路径                                                     | 说明                                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `dist/Script.js`                                       | **本仓库发布的覆写脚本**：上游最新精简版 + 本仓库补丁（Discord / Anthropic / Apple / DNS / 默认选中 / 地区调整），由 CI 定时构建 |
| `Script/Script.js`                                     | 上游精简版脚本快照                                                            |
| `Script/mihomoScript.js`                               | 上游全量版脚本快照                                                            |
| `Config/mihomoConfigLite.yaml` / `Config/mihomoConfig.yaml` | 上游配置文件快照（provider 式，独立使用，**不能**挂覆写脚本，见下文） |
| `overlay/`                                                                  | 补丁目录：`discord.js`（Discord 分流）、`apple.js`（Apple 分流，域名 + IP 双规则集）、`dns.js`（DNS 策略：统一国内直连解析器）、`service-defaults.js`（默认选中：Google→台湾、AI→日本、Discord→手动选择）、`anthropic.js`（Anthropic 分流：anthropic 规则集，规则置于 AI 之前）、`scholar.js`（学术资源：学术域名交给 Scholar 组，默认直连、可切代理；Google Scholar 前置走默认代理）、`regions.js`（地区调整：保留新加坡、台湾并在上游缺失时补齐，同时默认关闭地区自动选择组），构建时依次追加到上游脚本末尾 |
| `tools/build.mjs`                                      | 构建脚本：下载上游脚本 → 追加补丁 → 沙箱自检 → 写出`dist/Script.js`      |
| `Test/`                                                | 覆写脚本测试套件（单元 / 集成 / ES2020 兼容性 / QuickJS 引擎验证）            |
| `.github/workflows/`                                   | 定时构建与格式检查                                                            |

> `Script/`、`Config/` 是上游某一时点的快照，可能滞后于上游仓库；`dist/Script.js` 每次构建都基于上游的最新版本生成。两者内容不一致时，**以 `dist/Script.js` 为准**。

---

## 覆写脚本

### 注意事项

> [!IMPORTANT]
> ⚠️该脚本仅用于覆写机场提供的配置文件，请勿用于覆写自行编写的配置
>
> ⚠️输入配置中的节点必须是**内联的 `proxies:` 列表**。若配置里含有 `proxy-providers`，脚本会直接中断并报错：
>
> ```
> 配置文件中包含 proxy-providers，请使用机场提供的配置文件进行覆写
> ```
>
> 这是有意为之：provider 中的节点要等内核运行时才会下载，脚本无法对其做过滤、重命名与地区归类，所以覆写在这种输入上根本无法成立。仓库内的 `Config/*.yaml` 正是 provider 式配置，请直接把它当配置使用，**不要**给它挂覆写脚本。
>
> ⚠️脚本已解决部分机场抽象DNS导致无法解析节点或者使用脚本覆写导致解析出来节点延迟高的问题，请务必关闭代理软件的DNS覆写功能

### 脚本功能

- ✅ 解决机场私有 DNS 或节点域名 hosts 映射导致的节点解析问题（节点 hosts 映射将自动改写进节点 `server`，无需复制 hosts）
- ✅ 根据节点匹配情况动态生成地区策略组
- ✅ 自动补全地区国旗、折叠节点名多余空格、按名称去重
- ✅ 自动排除信息节点（流量、到期、官网、客服、订阅、网址等关键词）
- ✅ 自动识别节点倍率并归类为「低倍率节点 / 高倍率节点」
- ✅ 修复链式代理引用：`dialer-proxy` 目标改名时跟随更新，目标不存在时移除该字段
- ✅ 支持在脚本中配置自定义节点（自动生成“自建节点”策略组，与订阅节点重名时自动添加“自建-”前缀）
- ✅ 支持极简模式：只保留「默认代理 / 直连 / GLOBAL」，不生成分流组与地区组
- ✅ 支持自定义是否生成地区自动选择策略组（本仓库默认关闭，见 `overlay/regions.js`）
- ✅ 支持自定义是否隐藏地区手动选择策略组
- ✅ 支持自定义是否生成 高/低 倍率节点组
- ✅ 支持自定义是否将全部节点加入分流策略组
- ✅ 支持自定义是否过滤低倍率节点
- ✅ 支持自定义是否过滤高倍率节点
- ✅ 支持自定义是否过滤非地区节点
- ✅ 支持自定义是否屏蔽国外 QUIC 流量
- ✅ 支持自定义是否将订阅节点统一为 IPv4/IPv6 优先（同时开启时不生效）

### 配置项开关

脚本顶部 `ruleOptionsEnable` 中的开关（以本仓库发布的 `dist/Script.js` 为准；脚本跟随上游更新，可能新增开关，例如 `极简模式` 即为较新版本引入）：

| 开关                                                 | 默认  | 说明                                                             |
| ---------------------------------------------------- | ----- | ---------------------------------------------------------------- |
| `手动选择`                                         | true  | 生成「手动选择」策略组（含全部节点）                             |
| `自动选择`                                         | true  | 生成「自动选择」url-test 策略组                                  |
| `Google` `AI` `Telegram` `Steam` `AdBlock` | true  | 精简版内置的 5 个分流策略组                                      |
| `Scholar`                                          | true  | 生成 Scholar 组承接学术站点（默认「直连」保留机构 IP 认证，可在面板切到代理）；Google Scholar 单独前置走默认代理 |
| `极简模式`                                         | false | 只生成「默认代理 / 直连 / GLOBAL」，`MATCH` 直接走「默认代理」 |
| `生成地区自动选择组`                               | false | 每个地区组内附带一个`<地区>-自动选择` url-test 组（本仓库由 `overlay/regions.js` 默认关闭） |
| `隐藏地区手动选择组`                               | false | 隐藏地区手动选择组（同时影响「直连」组）                         |
| `生成倍率组`                                       | true  | 生成低倍率 / 高倍率策略组                                        |
| `分流组添加所有节点`                               | false | 把全部节点直接加入各分流策略组                                   |
| `过滤低倍率节点`                                   | false | 剔除低倍率节点                                                   |
| `过滤高倍率节点`                                   | false | 剔除高倍率节点                                                   |
| `过滤非地区节点`                                   | true  | 剔除匹配不到地区、且命中信息节点关键词的节点                     |
| `屏蔽国外QUIC`                                     | true  | UDP 443 且目标非国内地址一律 REJECT，防止 QUIC 绕过代理          |
| `代理IPV4优先` / `代理IPV6优先`                  | false | 统一节点 IP 版本，两者同时开启时不生效                           |

全量版另有 `负载均衡`、`FCM`、`YouTube`、`Microsoft`、`Apple`、`TikTok`、`Twitter`、`Meta`、`Line`、`Netflix`、`Emby`、`PikPak`、`Spotify`、`Crypto`、`EHentai` 等开关。

### 使用方法（脚本）

复制以下任意一个链接或者复制完整代码后按如图所示步骤导入到代理客户端，以 [Bettbox](https://github.com/appshubcc/Bettbox) 为例

- **精简版（推荐，含本仓库追加的 Discord 策略组）**，复制下面这个链接使用👇👇👇

```txt
https://raw.githubusercontent.com/miyoungawa/MyClash/main/dist/Script.js
```

- **全量版**（分流策略组更多，上游快照，不含 Discord）

```txt
https://raw.githubusercontent.com/miyoungawa/MyClash/main/Script/mihomoScript.js
```

|                             |
| --------------------------- |
| ![img](./Image/import.webp) |

### 处理流程

脚本的 `main(config)` 分四步覆写订阅配置：

1. **过滤与规范化节点**：剔除 `direct`/`reject`/`rematch` 类型与信息节点，补国旗、折叠空格、去重，修复链式代理引用，按需统一 IP 版本
2. **归类地区与倍率**：按节点名匹配地区与倍率，**只对匹配到的地区生成策略组**，未匹配到地区的节点归入「其他节点」
3. **组装策略组与规则**：生成「默认代理 / GLOBAL / 直连 / 漏网之鱼」等组与各分流组，装配 `rule-set` 规则（含国内直连前置规则、可选的国外 QUIC 拦截、兜底规则）
4. **重写 DNS 与 hosts**：保留必要的节点域名解析策略，按 hosts 映射改写节点 `server`，并写入完整的 DNS 配置

---

## DNS 说明

脚本**不继承订阅的 DNS**，而是重写整套 DNS（这也是要求关闭客户端 DNS 覆写的原因：DNS 配置与路由规则是配套设计的）：

| 字段                        | 取值                                                                 | 作用                                    |
| --------------------------- | -------------------------------------------------------------------- | --------------------------------------- |
| `default-nameserver`      | `114.114.114.114#DIRECT`、`223.5.5.5#DIRECT`                      | 引导用，解析下面那些 DoH 服务器域名本身 |
| `proxy-server-nameserver` | `114.114.114.114#DIRECT`、`223.5.5.5#DIRECT`                      | 解析节点`server` 域名                 |
| `nameserver`              | Cloudflare / Google DoH，均带`#默认代理`                           | 默认解析器，查询经代理，避免 DNS 泄露   |
| `nameserver-policy`       | `rule-set:cn` → 国内 DNS（`#DIRECT`）                             | 国内域名走国内解析                       |
| `direct-nameserver`       | `114.114.114.114#DIRECT`、`223.5.5.5#DIRECT`                      | 直连出口的解析                          |

此外固定开启 fake-ip（`198.18.0.1/15`、`2001:2::1/48`）、`cache-algorithm: arc`、`use-hosts`，并把 `rule-set:private`、`rule-set:fakeip_filter`、`rule-set:geolocation-cn` 加入 `fake-ip-filter`。

**关于机场的私有 DNS / 私人 DoH**：脚本只在「解析节点域名」这一件事上可能保留订阅里的私有 DNS，写入 `proxy-server-nameserver-policy`。保留条件是二选一：

- 订阅在 `nameserver-policy` 或 `proxy-server-nameserver-policy` 中**显式**为节点域名指定了该 DNS（此路径不做公共 DNS 过滤，原样保留）
- 该 DNS 未被识别为公共 DNS（脚本内置了 50 余条公共 DNS 名单，含 `nextdns`、`adguard`、`dnspod`、`doh.pub`、`dns.google` 等关键词），此时会被套用到全部节点域名上

因此：**若你的机场私人 DoH 域名中含有上述关键词，或只写在 `nameserver` 里且没有针对节点域名的 policy，它会被丢弃，节点域名改由写死的国内 DNS 解析**——如果节点域名只有该 DoH 能解析，就会出现节点解析失败。

同时脚本会用自己生成的 `hosts` 整体替换订阅的 `hosts`，其中固定包含：`doh.pub` / `cloudflare-dns.com` / `dns.google` 的 IP 映射（DoH 自举）、`services.googleapis.cn` 映射（修复谷歌商店下载）、以及 4 条 B 站 PCDN 域名映射到 `0.0.0.0`（解决视频卡顿）。

---

## 内置策略组

> - 若不需要某个分流策略组，可在脚本中将 `ruleOptionsEnable` 对应值设为 `false`
> - 除「GLOBAL」「默认代理」外，未启用/未生成对应内容的组不会出现在最终配置中

**两个版本都会生成**

- `GLOBAL`
- `默认代理`
- `手动选择`
- `自动选择`
- `直连` （可自定义 `双栈/IPv4优先/IPv6优先/仅IPv4/仅IPv6`）
- `漏网之鱼` （极简模式下不生成，`MATCH` 直接走「默认代理」）

**精简版内置分流组**

- `Google` （有台湾节点时默认选中「台湾」地区组）
- `AI` （默认选中「日本」，由 `overlay/service-defaults.js` 改写上游默认的「美国」）
- `Telegram`
- `Steam`
- `AdBlock`

**仅全量版**

- `负载均衡`
- `FCM` （默认选中「直连」）
- `YouTube`
- `Microsoft`
- `Apple`
- `TikTok`
- `Twitter`
- `Meta` （Facebook/Instagram/WhatsApp/Messenger/Threads）
- `Line`
- `Netflix`
- `Emby`
- `PikPak`
- `Spotify`
- `Crypto`
- `EHentai`

**本仓库追加**

- `Discord` （由 `overlay/discord.js` 注入，仅 `dist/Script.js` 包含；补丁会把它插在基础策略组之后、Google 等宽泛规则之前，避免 Discord 附件域名被 Google 规则提前匹配）
- `Anthropic` （由 `overlay/anthropic.js` 注入，仅 `dist/Script.js` 包含；规则集为 `geosite/anthropic.mrs`，覆盖 `claude.ai` / `claude.com` / `anthropic.com` 及 CDN、Claude Code 遥测域名。**规则置于 AI 之前**——上游 AI 组使用的 `category-ai-!cn` 已 `include:anthropic`，若 AI 规则先执行，本组永远无法命中；其余 AI 服务仍由 AI 组接管。默认选中「家宽节点」（住宅/原生 IP 组，由上游 `生成家宽节点组` 生成）；没有家宽节点时不写入该默认值）
- `Scholar` （由 `overlay/scholar.js` 注入，仅 `dist/Script.js` 包含。**全部学术域名交由 Scholar 组**：`RULE-SET,scholar,Scholar` 覆盖 `category-scholar-!cn`（Elsevier/ScienceDirect、Springer、Wiley、IEEE、ACM、Nature、Science、T&F、SAGE、JSTOR、PubMed、arXiv 等），组内附带「直连」选项且默认选中「直连」——保留校园网出口 IP 的机构订阅认证；在面板把 Scholar 切到代理后，所有出版商站点随之走代理。**Google Scholar 单独走代理**：该域名同时属于 `category-scholar-!cn` 与 `geosite/google`，因此 `RULE-SET,google_scholar,默认代理` 以 `priority` 插到最前，避免被 Scholar 组默认的「直连」截走而无法访问。CN 学术站点仍由 `geolocation-cn` 直连。校外使用 CARSI / 校园 VPN 时该直连规则依然成立）
- `Apple` （由 `overlay/apple.js` 注入，仅 `dist/Script.js` 包含；对照组上游全量版的 Apple 组，精简版中被移除。规则集取自 `appshubcc/bett-rules`（`meta-rules-dat` 的 fork，父仓库没有 `geoip/apple.mrs`）：`geosite/apple.mrs`（域名）+ `geoip/apple.mrs`（IP 段，`no-resolve`），两条规则各出现一次。**规则位于分流区**——`prefixRules` 中已有的 `apple_cn`（中国区 Apple 域名）直连规则优先执行，所以中国区 CDN 保持直连，本组只接管其余 Apple 流量。组内附带「直连」选项且默认选中「直连」，默认行为与改动前一致；需要走代理（美区账号 / Apple Intelligence）时在面板切到对应地区即可）
- DNS 策略 （由 `overlay/dns.js` 注入，仅 `dist/Script.js` 包含。**国内直连解析器**：`nameserver-policy:cn`（国内域名策略）与 `direct-nameserver`（直连出口）统一为 **`114.114.114.114#DIRECT`** / `223.5.5.5#DIRECT`（114 DNS 优先、阿里 DNS 备选）；`default-nameserver`（引导）与 `proxy-server-nameserver`（解析节点 `server` 域名）独立维护，当前同值（114 / 阿里）。顺序只是配置顺序——内核是**并发查询、取先返回者**，所以"首选"不保证被采用，但抗故障性好（某个解析器不可达时自动用另一个，不会因此断网）。**注意备用的真实适用边界**：只有主解析器完全无响应（超时 / SERVFAIL）时才会采用备用；若主解析器返回了内容（哪怕是一条已失效的 IP），内核会直接使用该结果，不会改用备用，IP 质量只能靠 `tcp-concurrent` 并发连接兜底（前提是返回多条候选）。刻意的例外：`nameserver` 仍走代理侧 DoH（防 DNS 泄露）、`rule-set:private` 仍为 `system`（局域网域名）、`rule-set:douyin` 保持上游的 `system + 字节 DNS`（抖音 CDN 调度））
- 默认选中改为 `Google` → 「台湾」、`AI` → 「日本」、`Discord` → 「手动选择」 （由 `overlay/service-defaults.js` 注入，仅 `dist/Script.js` 包含。mihomo 的 `select` 组支持 `default-selected`（源码 `SelectorOption`，官方文档未收录），**仅在客户端没有保存过该组的选择时生效**；在面板里选过之后由 `profile.store-selected` 缓存覆盖。Google 使用实际生成的台湾地区组名（兼容「台湾省」）；没有台湾节点时保留原有默认行为。若其他默认名称不在组的 `proxies` 列表中，内核会静默回落到列表第一项，构建脚本会对此做断言）
- 地区调整 `新加坡`、`台湾` 均保留 （由 `overlay/regions.js` 注入，仅 `dist/Script.js` 包含。脚本内地区表分为 `regionDefinitions`（判定是否地区节点）与 `allNodeGroupDefinitions`（节点匹配与建组）两个数组，增删地区必须同时处理两者，否则会出现「地区组没生成、节点却仍被当作地区节点」的问题，补丁已处理；地区移除机制仍然保留，若日后启用移除，被移除地区的节点不会被丢弃，而是归入「其他节点」。移除与去重均按关键词匹配而非完整名称，以兼容上游改名——上游曾把「台湾省」改名为「台湾」。台湾组当前由上游精简版内置，补丁另留一份兜底定义：上游删掉该地区时自动补上，上游已有（含旧名）时按关键词去重不会重复建组。另外补丁把`生成地区自动选择组`默认为`false`，各地区组内不再生成`香港-自动选择`这类 url-test 子组（地区组只保留节点列表）；需要按延迟自动切换时，把该开关或客户端里的对应开关重新打开即可）

**条件生成**

- `自建节点` （仅添加了自定义节点时生成。注意：上游已移除链式代理功能，`链式落地` / `链式中转` 组不再生成）

## 内置节点组

> - 地区组为手动选择（select）；顶层「自动选择」组默认仍启用。地区组的`<地区>-自动选择`子组已由 `overlay/regions.js` 默认关闭（`生成地区自动选择组` = `false`），组内只保留节点列表、默认选中第一个节点
> - 未匹配到地区组的节点将归类至 「其他节点」

- `香港`
- `日本`
- `美国`
- `新加坡` （上游精简版内置，`dist/Script.js` 保留；其节点同样受地区匹配与「其他节点」兜底逻辑处理）
- `台湾` （上游更名自「台湾省」，全量版与精简版均已内置；`dist/Script.js` 同样保留，由 `overlay/regions.js` 兜底：上游缺失该地区时自动补回）
- `低倍率节点`
- `高倍率节点`
- `家宽节点` （按节点名匹配 `家宽` / `住宅` / `原生 IP` / `家庭宽带` / `ISP` / `RES` / `residential`，由上游 `生成家宽节点组` 开关控制；`Anthropic` 组默认选中该组）
- `其他节点`

倍率识别说明：脚本**按节点名称正则匹配**倍率（并非读取倍率字段），默认将名称含 `2` 以上倍率标记的节点归入高倍率组，将 `0.x`、`0倍`、`免费`、`free`、`低倍`，以及名称含“下载”（不含“客户端/软件”）的节点归入低倍率组。因此需要机场在节点名中带上倍率信息才能生效。

---

## 配置文件

`Config/` 下是与脚本实现效果基本一致的静态配置文件，两者**互斥使用**：

- 配置文件：使用 `proxy-providers` 拉取订阅，不挂脚本，可在 `url` 处填入机场订阅链接（`age-secret-key` 按需填写）
- 覆写脚本：要求节点内联，用于覆写机场下发的配置

### 限制

- 不支持自定义启用/禁用配置项
- 无法根据节点匹配情况动态生成策略组
- 使用私有 DNS 或 hosts 节点域名映射的机场需要手动写入配置中
- 未匹配地区的策略组将回退至 REJECT

## 功能说明

- 仅适用于使用 [mihomo 内核](https://github.com/MetaCubeX/mihomo/tree/Alpha) 的代理客户端
- 全量版和精简版仅有分流策略组数量差异，其他基本一致，若不需要很多分流策略组，可使用精简版
- 内置的DNS配置已解决DNS泄露问题（在 Windows 上需要关闭系统的智能多宿主解析功能或在代理软件中开启 [严格路由](https://wiki.metacubex.one/config/inbound/tun/#strict-route)），DNS配置和路由规则是配套的，建议不要开启代理软件的DNS覆写或随意修改
- 规则采用 `rule-set` 模式，按需添加规则集，告别臃肿的 geodata，减少内存占用
- 规则以 `domain` 与 `ipcidr` 行为为主，相比 `classical` 查询效率更高
- 脚本会覆盖以下内核参数：`mixed-port: 7890`、`allow-lan: true`、`find-process-mode: strict`、`external-controller: 127.0.0.1:9090`（面板为 zashboard）、TUN 使用 `mips` 栈并开启 `strict-route`/`auto-redirect`、NTP 使用阿里云。订阅中对应的字段会被替换
- 脚本保持 ES2020 语法兼容：Bettbox 等客户端内置 QuickJS 引擎，超出该版本语法会导致脚本加载失败（这也是仓库内测试套件包含 ES2020 与 QuickJS 校验的原因）

---

## 构建与测试

### 构建（维护者）

`dist/Script.js` 由 [tools/build.mjs](./tools/build.mjs) 生成：

1. 下载上游精简版 `Script.js`（`AIsouler/MyClash` main 分支）
2. 校验上游关键结构标记（`ruleOptionsEnable`、`baseGroups`、`serviceConfigs`、`function main`），结构变化则中止，不发布错误脚本
3. 在脚本末尾依次追加 [overlay/](./overlay) 下的补丁（`discord.js`、`apple.js`、`dns.js`、`service-defaults.js`、`anthropic.js`、`scholar.js`、`regions.js`，数组顺序即执行顺序）
4. 在 Node `vm` 沙箱中实际执行一次 `main(示例配置)` 做断言：Discord 策略组与规则是否齐全、其规则是否位于 Google 规则之前、Anthropic 策略组与 anthropic provider 是否齐全、其规则是否仅出现一次且位于 AI 规则之前、其默认选中是否为「家宽节点」且存在于组内 `proxies` 中、Scholar 组与 `scholar` / `google_scholar` provider 是否齐全、组内是否含「直连」选项、`RULE-SET,scholar,Scholar` 是否位于 `geolocation-!cn` 之前且仅出现一次、Google Scholar 规则是否位于学术规则之前且指向「默认代理」、Scholar 默认选中是否为「直连」、Apple 策略组与 domain + ipcidr 双 provider 是否齐全、其默认选中是否为「直连」且该名称确实在组内 `proxies` 中、`RULE-SET,apple,Apple` 与 `RULE-SET,apple_ip,Apple,no-resolve` 是否各出现一次、`apple_cn` 中国区直连规则是否保留、`nameserver-policy` 的 `rule-set:cn` 与 `direct-nameserver` 是否已统一为「114 + 阿里」且 114 位于首位、`default-nameserver` / `proxy-server-nameserver` 是否同为纯 IP 解析器（独立维护、当前同值）、`nameserver` 是否仍保留代理出口、`rule-set:private` 是否仍为 `system`、`rule-set:douyin` 是否仍存在（后三条用于防止补丁改过头）、Google、AI 与 Discord 的 `default-selected` 是否为台湾地区组、「日本」、「手动选择」且该名称确实存在于对应组的 `proxies` 中、没有台湾节点时 Google 是否保留有效的默认行为、香港 / 日本 / 美国 / 新加坡 / 台湾是否均已生成、台湾与新加坡节点是否分别落在对应地区组内、未匹配地区的节点是否归入「其他节点」、是否已无`X-自动选择`地区自动选择子组、所有 `RULE-SET` 引用是否有对应 provider、策略组名是否重复、所有 rule-provider 的 URL 是否可用（404 判定失败，网络错误仅告警）
5. 全部通过后才覆盖 `dist/Script.js`

`.github/workflows/update-script.yml` 每 6 小时检查一次上游变化，也可手动触发；`overlay/`、`tools/`、workflow 自身有改动时会立即重建。

执行构建：

```bash
node tools/build.mjs
```

### 测试

针对仓库内 `Script/` 快照的自动化测试（仅需 Node.js）：

```bash
node Test/run-tests.js
# 或
npm --prefix Test test
```

可按需只运行某一部分（参数可组合）：

```bash
node Test/run-tests.js --node     # 仅 Node 单元+集成测试
node Test/run-tests.js --es2020   # 仅 ES2020 兼容性检查
node Test/run-tests.js --quickjs  # 仅 QuickJS 引擎验证
```

兼容性验证依赖两个可选包，首次使用前安装（未安装时对应部分自动跳过）：

```bash
npm --prefix Test install
```

- `espree`：以 `ecmaVersion: 2020` 解析脚本，并静态扫描是否使用 ES2021+ 内置 API
- `quickjs-emscripten`：用真实 QuickJS 引擎加载脚本并调用 `main()`

测试详情见 [Test/README.md](./Test/README.md)。

---

## 效果预览

- 客户端： [Bettbox](https://github.com/appshubcc/Bettbox)

|                            |                            |                            |                            |
| -------------------------- | -------------------------- | -------------------------- | -------------------------- |
| ![img](./Image/IMG_1.webp) | ![img](./Image/IMG_2.webp) | ![img](./Image/IMG_3.webp) | ![img](./Image/IMG_4.webp) |
| ![img](./Image/IMG_5.webp) | ![img](./Image/IMG_6.webp) | ![img](./Image/IMG_7.webp) | ![img](./Image/IMG_8.webp) |

## 致谢

本项目基于 [AIsouler/MyClash](https://github.com/AIsouler/MyClash)，感谢原作者及以下项目与所有上游项目

- [dahaha-365/YaNet](https://github.com/dahaha-365/YaNet/blob/main/Mihomo/global_script.js)
- [YiXuanZX/rules](https://github.com/YiXuanZX/rules)
- [appshubcc/bett-rules](https://github.com/appshubcc/bett-rules)
- [217heidai/adblockfilters](https://github.com/217heidai/adblockfilters)
- [Koolson/Qure](https://github.com/Koolson/Qure)

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=miyoungawa/myclash&type=date&legend=top-left)](https://www.star-history.com/?repos=miyoungawa%2Fmyclash&type=date&legend=top-left)
