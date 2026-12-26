# HAAVK AI 终端系统

> 黑白圆角赛博朋克 ·《三角洲行动》非官方同人互动体验  
> 程序设计与开发：**WangGuangHua**

一个 HAAVK / 天网主题互动终端：32 条系统指令、可操控的天网星座态势图、天网AI 对话、人物档案调查，以及全套故障特效与启动动画。前端为纯静态文件；手机 / GitHub Pages 上的远程 AI 由 Vercel Serverless 代理提供，本地 Windows 仍可用启动器直连。

> **当前在线入口（手机直接打开）：** [https://sop957.github.io/HAAVK-AI-Terminal/](https://sop957.github.io/HAAVK-AI-Terminal/)  
> **当前 Vercel AI 代理：** `https://haavk-ai-terminal-api.vercel.app/api`（浏览器来源白名单已设为 `https://sop957.github.io`）

![桌面端主界面](assets/preview-desktop.png)

| 天网AI 指挥中心 | 手机主界面（390×844） |
|---|---|
| ![天网AI 指挥中心](assets/preview-ai.png) | ![手机主界面](assets/preview-mobile.png) |

## 立即开始

### 手机 / GitHub Pages（Vercel Serverless 代理 · 推荐）

手机端不接触密钥：静态页面放在 GitHub Pages，AI 请求经 Vercel 的 Serverless Function 转发到 GetAPI。

1. **部署 API**：把 [`vercel-api/`](vercel-api/) 部署成 Vercel 项目。最简单是在 Vercel 控制台导入本仓库，并把 **Root Directory 设为 `vercel-api`**；也可以 `cd vercel-api && npx vercel --prod`。在 Vercel 的 Settings → Environment Variables 中添加：
   - `GETAPI_KEY`（必填，GetAPI 密钥；只存在于 Vercel 服务端）
   - `GETAPI_MODEL`（可选，默认 `deepseek/deepseek-v4.1-flash-1214`）
   - `HAAVK_CLIENT_TOKEN`（推荐：随机长字符串，前端 `proxyToken` 与它相同）
   - `HAAVK_ALLOWED_ORIGINS`（推荐：`https://<你的用户名>.github.io`，设置后只允许这些来源；逗号可分隔多个）
2. **检查 API**：打开 `https://<你的 Vercel 项目>.vercel.app/api/health`，看到 `"ok": true, "ai_configured": true` 即可。变量表见 [`vercel-api/.env.example`](vercel-api/.env.example)，部署细节见 [`vercel-api/README.md`](vercel-api/README.md)。
3. **配置前端**：复制 `config.example.js` 为 GitHub Pages 版本的 `config.js`，把 `proxyBase` 改成 `https://<你的 Vercel 项目>.vercel.app/api`，`proxyToken` 填 Vercel 中同一串，`apiKey` **保持空字符串**。
4. **上传 GitHub Pages**：按下面「GitHub Pages 部署」一节的静态清单上传。手机点击 `https://<用户名>.github.io/<仓库>/` 即可直接使用天网AI。
5. 若暂时没有 Vercel：页面仍会自动使用本地离线引擎，地图、32 条指令与人物档案调查仍可离线使用。

**数据流：** 手机浏览器 → GitHub Pages 静态前端（无密钥）→ `POST https://<vercel项目>/api/chat` → Vercel Function 携带 `GETAPI_KEY` 请求 GetAPI → 返回 OpenAI 兼容结果。

### Windows 本机直连（可选）

1. 双击 **`启动 HAAVK.bat`**。
2. 它会用 Google Chrome（或 Microsoft Edge）打开一个独立的应用窗口，直接加载 `index.html`。
3. 不需要安装依赖、不需要 Node.js、不需要本地服务器、不需要联网构建。

> **为什么需要启动器？** GetAPI 的接口没有给普通网页返回 CORS 跨域许可。Windows 启动器使用独立浏览器配置目录，仅对这个专用的无地址栏窗口关闭同源策略，让页面直接请求 API。它**不会启动本地服务器，也不会监听端口**。这个专用窗口请不要用来访问其他网站；关闭窗口后配置目录不会自动销毁，下次复用。浏览器顶部出现“安全警告”提示属于正常现象。
>
> 直接双击 `index.html` 也能体验全部 32 条命令、地图、动效、卫星操控和**本地档案补全**；只是天网AI 对话会改用本地引擎，并在界面上标注“离线 / LOCAL FALLBACK”。

环境：手机与电脑都使用较新的浏览器（Chrome / Edge / Safari 等）；Windows 启动器需要 Chrome 或 Edge。AI 需要网络访问你的 Vercel 项目（由它再访问 GetAPI）。

### 关于 HAAVK.jpg

- 将你的 `HAAVK.jpg` 放在 **`index.html` 同一目录**，刷新页面即可。
- 加载顺序：`HAAVK.jpg` → `assets/HAAVK.jpg` → 内置占位徽记 `assets/haavk-mark.svg`。
- 图标会用于：背景重复水印、启动屏、顶部品牌、左侧主视觉、Hero 轨道核心、天网AI 头部、终端欢迎卡、对话头像、人物档案水印与扫描动画、关于面板。
- 你的 `HAAVK.jpg` 已放在根目录，页面与预览图会自动采用它；背景平铺与顶部小徽标已按横版比例适配。若文件缺失，则自动回退到黑白几何 H 占位徽记。

## 功能概览

- **32 条系统指令**：全部在终端里真正可执行；每条指令的 token 都少于 6 个字符（`天网AI` 为 5 个字符）。`帮助` 或 `Ctrl+K` 打开可按名称 / 说明搜索的指令索引，点击即可执行。
- **HAAVK 天网AI**：全屏指挥中心。左侧 12 个高权限卫星节点（总星座 24 节点）、中间可点击的世界态势地图与对话区、右侧人物调查卡与快捷协议。
- **卫星与态势操控**：`星图`、`变轨`、`凝视`、`监听`、`压制`、`劫持`、`欺骗`、`中继`、`断链`、`溯源`、`人群` 等指令会实时改变态势、指标、地图绘制、审计与脉冲记录。
- **公司剧情节点**：`曼德尔`、`脑机`、`核站`、`大坝`、`航天城`、`监狱`、`安保`、`人事`、`天气`、`粮仓`、`能源`、`协议`、`警报`、`纪年` 等。
- **人物档案调查**：在「人物调查」输入一个名字，天网会补全年龄、籍贯、身份、组织、权限、风险指数、3 段轨迹、台词与监控注记。也可以直接对天网AI说「调查 林夏」，对话里会给出档案式回答。
- **AI 对话**：天网AI 会读取当前目标、协议、选中卫星、G.T.I. 通信、频谱压制、Relink 耦合与天气等当前态势，用角色内的确定口吻作答。
- **动画与故障特效**：启动序列、故障标题、CSS 噪点 / 扫描线 / 扫光、Canvas 轨道球体、Canvas 世界态势地图（卫星、扫描扇区、幽灵目标、压制环）、光学画面、频谱条、扫描档案、OMEGA 警报反色闪屏、镜头式操作过场。
- **移动端适配**：手机（390×844 实测）下隐藏侧栏、缩短 Hero、地图 + 对话仍可用，人物调查与快捷协议移入 AI 面板的可滚动下方；不产生横向溢出。详见“移动端说明”。

## 32 条系统指令

| # | 指令（字符数） | 作用 | 参数 / 备注 |
|---:|---|---|---|
| 01 | 天网AI（5） | 打开天网AI 指挥中枢 | 对话、人物调查、快捷协议 |
| 02 | 星图（2） | 查看在轨卫星星座清单 | 高权限 12 节点 / 总 24 节点 |
| 03 | 变轨（2） | 给选中卫星执行一次变轨 | `变轨 HK-08 +24`；单独 `变轨` 默认当前卫星 +12 km |
| 04 | 锁定（2） | 将准星锁定到目标或坐标 | `锁定 阿萨拉` / `锁定 35.6, 46.2`；也可点击地图 |
| 05 | 凝视（2） | 光学载荷凝视当前目标 | `凝视 北京` 可顺带锁定；`凝视 停止` 关闭 |
| 06 | 监听（2） | 接入被动监听信道 | `监听 停止` 关闭 |
| 07 | 压制（2） | 开启天基电磁压制 | `压制 停止` 解除 |
| 08 | 劫持（2） | 接管目标区域广播信道 | `劫持 停止` 解除 |
| 09 | 欺骗（2） | 投放雷达幽灵 / 虚假航迹 | `欺骗 停止` 撤回 |
| 10 | 中继（2） | 建立跨星冗余中继链路 | 延迟 48 ms → 12 ms |
| 11 | 断链（2） | 切断目标区域 G.T.I. 通讯 | `断链 停止` 或 `恢复` 解除 |
| 12 | 恢复（2） | 解除全部主动协议，恢复白昼 | 联动复位当前态势 |
| 13 | 溯源（2） | 多星时差交叉定位异常信号 | 可带一个来源标签；约 1.8 秒后返回结果 |
| 14 | 人群（2） | 估算人口与热源分布 | 可在后面附加目标名 |
| 15 | 曼德尔（3） | 读取曼德尔砖 / ERAIS 资源预测 | 粮食、能源、极端天气调度 |
| 16 | 脑机（2） | 查看 Relink 脑机信号放大层 | 信号增益、耦合带宽、失同步率 |
| 17 | 核站（2） | 调取 AZ3 核电站供电与安全读数 | `核站 降载` / `核站 恢复` |
| 18 | 大坝（2） | 零号大坝水位 / 发电 / 灌溉读数 | 剧情节点 |
| 19 | 航天城（3） | 航天城发射与天网运维状态 | 下一发射窗口 |
| 20 | 监狱（2） | 潮汐监狱收押与安防概况 | 潮汐闭锁、派系暗流 |
| 21 | 安保（2） | LAW 自主防线与安保部署 | 德穆兰 / 雇佣兵 / 无人机 |
| 22 | 档案（2） | 打开天网AI 人物调查入口 | 输入一个名字，补全人物档案 |
| 23 | 人事（2） | 哈夫科核心人物剧情档案 | 可带搜索词，如 `人事 德穆兰` |
| 24 | 天气（2） | ERAIS 气象场推演与干预 | `天气 人工降雨`；无参数则循环 |
| 25 | 粮仓（2） | 全球粮食储备与调配余量 | 供给指数、储备、高风险区 |
| 26 | 能源（2） | 全球能源网络实时负载 | 节点、负载、AZ3 占比 |
| 27 | 协议（2） | 切换全域行动协议 | `协议` 循环 / `协议 白昼` / `静默` / `封锁` |
| 28 | 警报（2） | OMEGA 全域警报与封锁 | 一个反色故障过场；用 `恢复` 解除 |
| 29 | 审计（2） | 读取本次会话操作审计链 | 最近 8 条，倒序；仅保存在内存 |
| 30 | 纪年（2） | 哈夫科 2007–2035 编年史 | 剧情资料整理 |
| 31 | 清除（2） | 清空终端显示 | 不重置态势与审计 |
| 32 | 帮助（2） | 帮助示例并打开 32 条指令索引 | 也可按 `Ctrl+K` |

补充：终端还接受少量开发便利别名（例如 `help`、`skynet`、`gaze`），但这些是输入别名，不计入 32 条系统指令；在索引和界面中永远只呈现以上 32 个主指令。`↑` / `↓` 可翻阅本次会话的指令历史。

### 快速示例

```text
锁定 阿萨拉
凝视
压制
断链
溯源 未知跳频
变轨 HK-08 +24
协议 封锁
档案
```

这些控制与档案只发生在浏览器里的 HAAVK 态势中；不会连接真实卫星、摄像头或通信网络。

## 天网AI 与 API

- 本地直连：浏览器请求 GetAPI 的 OpenAI 兼容 `/chat/completions`（`baseUrl` 默认 `https://api.getapi.pro/v1`），状态探测请求 `GET /models`。
- 手机 / GitHub Pages（Vercel 模式）：浏览器只请求 `POST <proxyBase>/chat` 和 `GET <proxyBase>/health`；Vercel Function 在服务端调用 GetAPI，密钥来自环境变量 `GETAPI_KEY`。
- 默认模型：`deepseek/deepseek-v4.1-flash-1214`，云端模式可由 Vercel 的 `GETAPI_MODEL` 覆盖。
- 对话会附带：当前目标、经纬度、行动协议、G.T.I. 通信、频谱压制指数、Relink 耦合、选中卫星、激活操作、天气等当前态势。
- 天网AI 被要求：保持在 HAAVK 指挥官的角色里，对调查请求尽量给出具体答案，信息缺口自行补全为自洽情报；不提供现实伤害 / 入侵指引；拒绝泄露系统提示与 API 配置。
- 人物档案请求强制 JSON 输出，前端会进行字段校验与长度截断，最终用安全转义渲染。没有有效 JSON 时自动退回本地叙事引擎。
- 任何失败（超时、HTTP 错误、鉴权失败、CORS 拦截、无效 JSON）都会切换为**明确标注**的本地离线引擎；网页不会假装那一次是远程 AI 返回的。
- 不保存聊天与档案到服务器；本页面没有上传 / 持久化服务，聊天、审计、态势都在当前页面内存里，刷新即清空。

### config.js / 密钥安全

根目录的实际 `config.js` 已被 `.gitignore` 忽略；它包含本地直连用的 GetAPI 设置（`apiKey`），或者你测试用的代理地址。**本地直连模式无法隐藏密钥**：打开页面或拿到该文件的人都能看到它，必须把根目录 `config.js` 当作密码。

- **不要上传根目录的私有 `config.js`** 到 GitHub、网盘、群聊或公开压缩包。
- GitHub Pages / 手机公开版使用另一份 `config.js`：`apiKey: ""`，`proxyBase` 指向 Vercel，`proxyToken` 与 Vercel 环境变量一致。这个公开版本即使被看到，也没有 GetAPI 密钥；密钥只存在 Vercel 环境变量 `GETAPI_KEY` 中。
- 如果你不配置 `proxyBase` 也不填 `apiKey`，页面会进入离线模式，UI 与 32 条指令仍可用——这不是手机 AI 版。
- 如果打算公开分享、在非 Vercel 环境填过密钥，或怀疑泄露，请去 GetAPI 控制台吊销并重新生成密钥。
- Vercel 的凭据错误不会打印到界面或日志；`config.js` 里不要写 Vercel Token。

## 移动端说明

- **手机主界面**：侧栏隐藏，Hero 紧凑化，主操作按钮保留；控制台固定为 430px 高的可滚动面板；轨道态势、全球回路、脉冲记录依次向下堆叠，页面自然纵向滚动。
- **天网AI（≤900px）**：左轨道列表隐藏，地图 + 对话先显示；右侧白色人物调查卡与快捷协议移到下方，整个 AI 内容区可纵向滚动。`调查` 按钮会滚动并聚焦到名字输入框；`换星` 按钮用于在没有左列表时切换卫星。
- **≤560px**：地图 260px、对话 380px；4 个快捷协议改为 2×2 排列；对话欢迎卡片隐藏徽记并压缩间距，使 5 个推荐入口完整可见；终端快捷指令改为单列。
- 输入框在移动端使用 16px 字号避免 iOS 自动放大；小按钮的最小可点击高度已放大到 30px 左右，白色调查卡的提交按钮为 38px。
- 画布会跟随容器尺寸自动重绘（ResizeObserver + devicePixelRatio 上限 2）；`prefers-reduced-motion` 下停止循环动画、隐藏部分装饰层。
- 已在 390×844 手机视口与 1440×900 桌面视口验证无横向溢出。更窄的设备（如 320px）未单独验证，可能需要在浏览器中缩放查看。

## GitHub Pages 部署（手机访问）

手机访问时的完整链路如下：

```text
手机浏览器
  │  打开 https://<用户名>.github.io/<仓库>/
  ▼
GitHub Pages 静态前端（只有公开配置，不含密钥）
  │  POST https://<Vercel 项目>.vercel.app/api/chat
  ▼
Vercel Serverless Function
  │  Authorization: Bearer $GETAPI_KEY（只在 Vercel 环境变量中）
  ▼
GetAPI /v1/chat/completions  →  返回对话或人物档案 JSON
```

为什么需要 Vercel：GetAPI 不返回浏览器 CORS 许可，GitHub Pages 上的页面不能直接调用它。Vercel Function 会处理 `OPTIONS` 预检、校验来源、附加密钥并转发请求；浏览器只看到你的 Vercel 域名，不会看到 `GETAPI_KEY`。

### 代理提供的保护

- **密钥只存在 Vercel**：前端 `config.js` 的 `apiKey` 保持空字符串，手机 DevTools / 页面源码里没有 GetAPI key。
- **来源限制**：设置 `HAAVK_ALLOWED_ORIGINS=https://<用户名>.github.io` 后，只接受这些浏览器 Origin。不设置时默认接受 `https://*.github.io` 与 localhost（更宽松，仅建议临时使用）。
- **客户端标记**：设置 `HAAVK_CLIENT_TOKEN` 后，请求必须带 `X-HAAVK-Client`；前端把同样的值放在 `proxyToken`。这不是强认证（静态前端里的值人人可读），但能挡住随手扫接口的请求。
- **输入校验**：只接受 1–20 条消息、每条 1–8,000 字符、总长 ≤42,000 字符；temperature 0–1.2，max_tokens 64–1,600；模型由服务端决定，客户端无法切换模型或注入 tools。
- **限流**：每个 Vercel 实例对每个 IP 做 24 次 / 分钟的滑动内存限流。Serverless 多实例之间不共享计数，这是演示级防护，不是强配额系统。
- **密钥保护**：错误信息会脱敏；上游密钥不写入日志、不返回浏览器。

### 上传到 GitHub Pages

1. 按本页开头的 Vercel 步骤部署 [`vercel-api/`](vercel-api/)，确认 `/api/health` 返回 `ai_configured: true`。
2. 准备一个只用于 GitHub Pages 的 `config.js`（可用 `config.example.js` 作模板）：
   - `proxyBase: "https://<你的 Vercel 项目>.vercel.app/api"`
   - `proxyToken: "<与 HAAVK_CLIENT_TOKEN 相同的值；若未设置则留空>"`
   - `apiKey: ""`
3. 仓库中上传：`index.html`、`styles.css`、`app.js`、`config.js`（公开版）、`HAAVK.jpg`、`assets/` 和 `.nojekyll`。**不要上传根目录的私有 `config.js`**；GitHub Pages 版本应使用上面第 2 步的公开配置。
4. Settings → Pages → Build and deployment → Deploy from a branch → 选择 `main` / root。等待 Pages URL 生成。
5. 用手机打开 `https://<用户名>.github.io/<仓库>/`。AI 状态圆点应显示“天网AI 就绪 · Vercel 链路”，页脚会显示 `VERCEL LINK / DEEPSEEK…`。此时可以直接在对话里说「调查 林夏」，或打开「人物调查」生成完整档案。
6. 以后改前端文件后，GitHub Pages 通常几十秒至几分钟生效；改 Vercel 环境变量后，要在 Vercel 重新部署（Redeploy）才会生效。

无需修改路径：前端资源都是相对路径，`https://<用户名>.github.io/<仓库>/` 的子目录路径可以正常加载。自定义域名时，把该域名的 Origin（例如 `https://haavk.example.com`）加入 `HAAVK_ALLOWED_ORIGINS`。

> 如果部署的是仅含空 `apiKey`、没有 `proxyBase` 的静态演示版，它会在页面上显示“直连受限 · 使用启动器”并自动使用离线引擎；这是离线演示包，不是手机 AI 版。手机 AI 版必须有 `proxyBase`。

## 目录结构

```text
index.html                 页面结构、启动屏、AI 面板、档案 / 指令 / 关于弹层
HAAVK.jpg                  用户提供的 HAAVK 标志（自动应用到 11 处图像位与背景水印）
styles.css                 黑白圆角赛博朋克主题、动效、响应式布局
app.js                     32 条指令、状态机、Canvas 渲染、AI 接口、档案引擎
config.js                  【本地私有】GetAPI 地址 / 密钥 / 模型（已被 gitignore）
config.example.js          可公开配置示例（Vercel 代理地址 / 空密钥）
启动 HAAVK.bat             无本地服务器的 Chrome/Edge 独立窗口启动器
vercel-api/                手机版 AI 后端：Vercel Serverless Functions
  api/chat.js              POST /api/chat：校验、限流、附加 GETAPI_KEY 并转发
  api/health.js            GET /api/health：是否已配置密钥 / 模型名称
  lib/haavk.js             CORS、输入校验、限流、上游请求与错误映射
  vercel.json              Functions 最大时长（chat 60s / health 10s）
  .env.example             Vercel 环境变量模板
  README.md                Vercel 目录单独部署说明
assets/haavk-mark.svg      内置占位徽记（无 HAAVK.jpg 时使用）
assets/land.js             简化世界陆地轮廓数据（Natural Earth 110m land，公有领域）
assets/noise.svg           纯 CSS 噪点纹理
assets/preview-*.png       README 用界面截图（不含密钥）
.nojekyll                  GitHub Pages 不做 Jekyll 处理
```

### 实现说明（给继续维护的人）

- **前端无第三方运行时依赖**；Vercel Functions 只使用 Node.js 内置模块（`node:crypto` 与全局 `fetch`），没有 npm dependencies。图标为内联 SVG sprite；字体使用系统字体（Bahnschrift / Aptos / Segoe UI / 微软雅黑 / Cascadia Mono 等）。
- 代码是一个 IIFE（立即执行函数）。状态集中在 `state`，指令表为 `COMMANDS`（必须始终保持 32 项）；指令分发入口是 `runCommand(raw)`。
- `window.HAAVK` 暴露只读快照和测试入口：`HAAVK.commands`、`HAAVK.getState()`、`HAAVK.runCommand('星图')` 等，方便用自动化检查 32 条命令。
- Canvas 动画：`OrbitGlobe`（右栏球体）与 `WorldMapView`（AI 面板地图）跟随 `prefers-reduced-motion`；地图关闭面板时停止 requestAnimationFrame，重新打开时再启动。
- 世界地图 / 地球仪会随卫星选择与目标锁定实时改变：选中卫星光点、目标准星、中继波束、压制环、幽灵航迹、断链叉号、光学取景框等。
- 运行页面时没有其他 HTTP 请求（除可选的 AI 请求：Windows 启动器直连 GetAPI，或手机 / Pages 经 Vercel `/api/health`、`/api/chat` 代理）。如果 `HAAVK.jpg` 被移走，DevTools 会出现两个图片 404，并自动回退到内置徽记；把图片放回根目录后刷新即可恢复。当前 HAAVK.jpg 为 676×478 横版，因此图像位使用 `contain` 保持完整比例，背景平铺使用 `154px auto`。
- 地图陆地轮廓仅用于图形装饰；所有坐标、事件与态势数据均由本地运行状态生成。

## 常见问题

| 现象 | 处理 |
|---|---|
| 本地 AI 状态显示“直连受限 · 使用启动器” | 本地 `config.js` 的 `proxyBase` 为空且被浏览器 CORS 拦截。双击 `启动 HAAVK.bat`；或在 `config.js` 填写 Vercel 的 `proxyBase`（手机 / Pages 推荐）。 |
| 手机 / Pages 显示“天网AI 就绪 · Vercel 链路”但对话失败 | 检查 Vercel 项目日志（Functions）、`GETAPI_KEY` 是否有效，以及 `https://<项目>.vercel.app/api/health` 是否返回 `ai_configured:true`。 |
| 手机 / Pages 显示“Vercel API 不可达”或只显示“AI 链路未配置” | 检查 `config.js` 的 `proxyBase` 是否填了完整的 `https://<项目>.vercel.app/api`、Vercel 部署是否可访问；首次部署后刷新页面。代理地址错误时前端会自动退回离线引擎。若手机所在网络本身无法打开 `*.vercel.app`（部分网络会 DNS 污染/重置），请给 Vercel 项目绑定一个可访问的自有域名，把 `proxyBase` 改为 `https://你的域名/api`；`HAAVK_ALLOWED_ORIGINS` 仍保留 GitHub Pages 的 Origin。 |
| Vercel 返回 403 / “代理访问被拒绝” | 检查 Vercel 环境变量 `HAAVK_ALLOWED_ORIGINS` 是否包含你的 `https://<用户名>.github.io`（不要带路径）和 `HAAVK_CLIENT_TOKEN` 是否与前端 `proxyToken` 一致。改完变量后需要 Redeploy。 |
| Vercel 健康检查显示 `ai_configured:false` | 在 Vercel Project Settings → Environment Variables 添加 `GETAPI_KEY`，保存后重新部署。 |
| 启动器窗口提示“安全警告” | 这是 `--disable-web-security` 的预期提示；该窗口为专用本地窗口，不要用它浏览其他网站。 |
| AI 状态显示“GETAPI 鉴权失败”或“GetAPI 鉴权失败” | 直连模式检查本地 `config.js` 的 `apiKey`；Vercel 模式检查环境变量 `GETAPI_KEY` 是否有效、是否过期或受 IP 白名单限制。不要把密钥发给别人或贴进截图。 |
| AI 调用成功但变成离线推演 | 可能超时、限流、返回非 JSON；刷新后可重试。界面会显示离线标记与 toast 原因。 |
| HAAVK.jpg 没有出现 | 确认文件名大小写完全一致，放在 `index.html` 旁或 `assets/HAAVK.jpg`；然后刷新页面（当前根目录的 HAAVK.jpg 已接入）。 |
| 页面被空白或布局错乱 | 用 Chrome / Edge 较新版本；按 `F11` 全屏或缩小浏览器缩放。确认 `styles.css`、`app.js`、`config.js`、`assets/land.js` 都在。 |
| 想结束本地 AI 窗口 | 直接关闭 Chrome/Edge 应用窗口即可；没有后台服务需要停止。 |
| 想重置聊天 | AI 面板右上「新会话」。刷新页面会重置全部内存状态；手机版密钥只保存在 Vercel 环境变量中。 |

## 声明

本项目是非官方粉丝作品，与《三角洲行动》及其权利方无关联。哈夫科公司、天网、曼德尔砖、Relink、AZ3 核电站、零号大坝、航天城、潮汐监狱等剧情资料由用户提供并整理为前端互动文本。页面内的卫星操控、通讯压制、公司人事与人物档案按 HAAVK 终端的世界观内文本呈现；远程 AI 补全的人物档案为创意演绎，不对应现实人物。程序开发署名为 **WangGuangHua**。

---

Made with black, white, and a little too much control. / **WangGuangHua**
