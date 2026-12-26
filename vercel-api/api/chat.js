'use strict';

const H = require('../lib/haavk');

module.exports = async function handler(req, res) {
  const requestId = H.newRequestId();
  res.setHeader('X-Request-Id', requestId);
  try {
    const originAllowed = H.initResponse(req, res);
    if (!originAllowed) return H.sendError(res, 403, 'origin_not_allowed', '请求来源未被允许。', requestId);
    if (req.method === 'OPTIONS') return H.endNoContent(res);
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST, OPTIONS');
      return H.sendError(res, 405, 'method_not_allowed', '仅支持 POST。', requestId);
    }
    if (!H.checkClientToken(req)) return H.sendError(res, 401, 'client_token_required', '请求未通过客户端标记校验。', requestId);
    H.enforceRateLimit(req);
    const input = await H.readJsonBody(req);
    const payload = H.normalizeChatPayload(input);
    const data = await H.callUpstream(payload);
    H.sendJson(res, 200, data);
  } catch (err) {
    if (err instanceof H.ApiFailure) {
      H.sendError(res, err.status, err.code, err.message, requestId, err.extraHeaders);
      return;
    }
    console.error('[haavk-api/chat]', requestId, (err && err.name) || 'Error');
    H.sendError(res, 500, 'internal_error', '天网AI 服务暂时出现异常。', requestId);
  }
};

module.exports.config = { maxDuration: 60 };
