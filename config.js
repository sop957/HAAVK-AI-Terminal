/* HAAVK AI 终端系统 — GitHub Pages 公开配置
 * GetAPI 密钥只保存在 Vercel 环境变量 GETAPI_KEY 中；本文件不含任何 GetAPI 密钥。
 * proxyToken 只是公开的客户端标记，与 Vercel 的 HAAVK_CLIENT_TOKEN 一致。
 */
window.HAAVK_CONFIG = Object.freeze({
  proxyBase: "https://haavk-ai-terminal-api.vercel.app/api",
  proxyToken: "aDdeLJ1i_RT_xDNAIMO-kLnaYgoyADvz",
  apiKey: "",
  model: "deepseek/deepseek-v4.1-flash-1214",
  baseUrl: "https://api.getapi.pro/v1",
  timeoutMs: 75000,
  appVersion: "32.2035.12"
});
