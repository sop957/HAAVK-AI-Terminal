'use strict';

const H = require('../lib/haavk');

module.exports = async function handler(req, res) {
  const requestId = H.newRequestId();
  res.setHeader('X-Request-Id', requestId);
  try {
    const originAllowed = H.initResponse(req, res);
    if (!originAllowed) return H.sendError(res, 403, 'origin_not_allowed', '请求来源未被允许。', requestId);
    if (req.method === 'OPTIONS') return H.endNoContent(res);
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET, OPTIONS');
      return H.sendError(res, 405, 'method_not_allowed', '仅支持 GET。', requestId);
    }
    if (!H.checkClientToken(req)) return H.sendError(res, 401, 'client_token_required', '请求未通过客户端标记校验。', requestId);
    const configured = H.hasUpstreamKey();
    const body = {
      ok: configured,
      ai_configured: configured,
      service: 'haavk-vercel-proxy',
      version: '1.0.0',
      model: H.getModel(),
      client_token_required: H.tokenRequired()
    };
    if (!configured) body.error = { code: 'server_not_configured', message: 'Vercel 尚未配置 GETAPI_KEY。' };
    H.sendJson(res, configured ? 200 : 503, body);
  } catch (err) {
    console.error('[haavk-api/health]', requestId, (err && err.name) || 'Error');
    H.sendError(res, 500, 'internal_error', '健康检查暂时失败。', requestId);
  }
};

module.exports.config = { maxDuration: 10 };
