/* HAAVK AI 终端系统 — 前端配置示例
 *
 * 手机 / GitHub Pages 推荐方案：前端只连你自己的 Vercel Serverless 代理，
 * GetAPI 密钥放在 Vercel 环境变量 GETAPI_KEY 中，永不进入本文件或浏览器。
 *
 * 本地直接连接（可选，仅在自己电脑上临时用）：
 *   proxyBase 留空，apiKey 填 GetAPI 密钥，然后双击「启动 HAAVK.bat」。
 *   该密钥会被浏览器页面读取，绝不要把这种本地 config.js 上传到 GitHub。
 */
window.HAAVK_CONFIG = Object.freeze({
  // 修改为你的 Vercel 项目地址，末尾保留 /api
  proxyBase: "https://YOUR-PROJECT.vercel.app/api",
  // 与 Vercel 环境变量 HAAVK_CLIENT_TOKEN 保持一致；未设置可留空
  proxyToken: "",

  // 直接连接 GetAPI 时才使用；公开部署请保持空字符串
  apiKey: "",
  model: "deepseek/deepseek-v4.1-flash-1214",
  baseUrl: "https://api.getapi.pro/v1",
  timeoutMs: 75000,
  appVersion: "32.2035.12"
});
