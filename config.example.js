/* HAAVK AI 终端系统 — 示例配置
 * 复制本文件为 config.js 后，填入你自己的 GetAPI 设置。
 *
 * 重要：纯前端无法真正隐藏密钥。config.js 只适合本机使用，
 * 请勿上传到 GitHub、公开服务器或分享给他人；上传前确认 .gitignore 已忽略 config.js。
 * GitHub Pages 静态演示请使用空 apiKey（页面会自动进入离线推演）。
 * GetAPI 未返回浏览器跨域许可，普通网页中的直连会被 CORS 拦截。
 * 本地 AI 请使用「启动 HAAVK.bat」；公开站点的 AI 需要你自己的 Serverless 代理。
 */
window.HAAVK_CONFIG = Object.freeze({
  baseUrl: "https://api.getapi.pro/v1",
  apiKey: "",
  model: "deepseek/deepseek-v4.1-flash-1214",
  timeoutMs: 75000,
  appVersion: "32.2035.12"
});
