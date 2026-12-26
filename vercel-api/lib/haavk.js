'use strict';

/**
 * HAAVK AI Terminal - shared helpers for Vercel Serverless Functions.
 * The GetAPI key lives ONLY in Vercel Environment Variables (GETAPI_KEY).
 */
const crypto = require('node:crypto');

const DEFAULT_BASE_URL = 'https://api.getapi.pro/v1';
const DEFAULT_MODEL = 'deepseek/deepseek-v4.1-flash-1214';
const MAX_BODY_BYTES = 96 * 1024;
const UPSTREAM_TIMEOUT_MS = 55000;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 24;
const rateBuckets = new Map();

function env(name, fallback) {
  const v = process.env[name];
  return (typeof v === 'string' && v.trim()) ? v.trim() : (fallback || '');
}

function getModel() { return env('GETAPI_MODEL', DEFAULT_MODEL); }
function getBaseUrl() { return env('GETAPI_BASE', DEFAULT_BASE_URL).replace(/\/+$/, ''); }
function hasUpstreamKey() { return !!env('GETAPI_KEY'); }

class ApiFailure extends Error {
  constructor(status, code, message, headers) {
    super(message);
    this.name = 'ApiFailure';
    this.status = status;
    this.code = code;
    this.extraHeaders = headers || {};
  }
}

function allowedOrigins() {
  const raw = env('HAAVK_ALLOWED_ORIGINS', '');
  if (!raw) return [];
  const list = [];
  for (const piece of raw.split(',')) {
    const s = piece.trim().replace(/\/+$/, '');
    if (!s) continue;
    if (s === '*') { list.push('*'); continue; }
    try { list.push(new URL(s).origin); } catch (_) { list.push(s); }
  }
  return list;
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  let u;
  try { u = new URL(origin); } catch (_) { return false; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  const list = allowedOrigins();
  // When HAAVK_ALLOWED_ORIGINS is configured, only those origins are allowed.
  if (list.length) return list.includes('*') || list.includes(origin) || list.includes(u.origin);
  // With no override, accept GitHub Pages sites and local development origins.
  if (u.protocol === 'https:' && /^[a-z0-9-]+\.github\.io$/i.test(u.hostname)) return true;
  if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return true;
  return false;
}

function initResponse(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Vary', 'Origin');
  const origin = req.headers && req.headers.origin;
  const allowed = isAllowedOrigin(origin);
  if (origin && allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-HAAVK-Client');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  return allowed;
}

function sendJson(res, status, payload, extraHeaders) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(body));
  if (extraHeaders) for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(body);
}

function sendError(res, status, code, message, requestId, extraHeaders) {
  sendJson(res, status, { error: { code, message }, requestId: requestId || undefined }, extraHeaders);
}

function newRequestId() { return crypto.randomUUID(); }

function checkClientToken(req) {
  const expected = env('HAAVK_CLIENT_TOKEN', '');
  if (!expected) return true;
  const got = String((req.headers && req.headers['x-haavk-client']) || '');
  const a = Buffer.from(expected), b = Buffer.from(got);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function tokenRequired() { return !!env('HAAVK_CLIENT_TOKEN', ''); }

function getClientIp(req) {
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim().slice(0, 80);
  return String((req.socket && req.socket.remoteAddress) || 'unknown');
}

function enforceRateLimit(req) {
  const ip = getClientIp(req), now = Date.now();
  let rec = rateBuckets.get(ip);
  if (!rec || now > rec.resetAt) { rec = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS }; rateBuckets.set(ip, rec); }
  rec.count += 1;
  if (rateBuckets.size > 2000) {
    for (const [key, value] of rateBuckets) if (value.resetAt < now) rateBuckets.delete(key);
  }
  if (rec.count > RATE_LIMIT_MAX) {
    const retry = Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
    throw new ApiFailure(429, 'rate_limited', '请求过于频繁，请稍后再试。', { 'Retry-After': String(retry) });
  }
}

async function readJsonBody(req) {
  let raw;
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) raw = req.body.toString('utf8');
    else if (typeof req.body === 'string') raw = req.body;
    else if (typeof req.body === 'object') return req.body;
    else throw new ApiFailure(400, 'bad_request', '请求体必须是 JSON 对象。');
  } else {
    const chunks = []; let total = 0;
    for await (const chunk of req) {
      const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += b.length;
      if (total > MAX_BODY_BYTES) throw new ApiFailure(413, 'payload_too_large', '请求内容过大。');
      chunks.push(b);
    }
    raw = Buffer.concat(chunks).toString('utf8');
  }
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) throw new ApiFailure(413, 'payload_too_large', '请求内容过大。');
  try { return JSON.parse(raw); }
  catch (_) { throw new ApiFailure(400, 'bad_json', '请求体不是合法 JSON。'); }
}

const ROLES = new Set(['system', 'user', 'assistant']);
function normalizeChatPayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ApiFailure(400, 'bad_request', '请求体必须是 JSON 对象。');
  if (!Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > 20) throw new ApiFailure(400, 'bad_messages', 'messages 必须是 1–20 条消息。');
  let total = 0; const messages = [];
  for (const m of input.messages) {
    if (!m || typeof m !== 'object' || !ROLES.has(m.role) || typeof m.content !== 'string') throw new ApiFailure(400, 'bad_messages', '消息格式无效。');
    if (m.content.length < 1 || m.content.length > 8000) throw new ApiFailure(400, 'bad_messages', '单条消息长度无效。');
    total += m.content.length;
    if (total > 42000) throw new ApiFailure(413, 'payload_too_large', '对话内容过长。');
    messages.push({ role: m.role, content: m.content });
  }
  let temperature = Number(input.temperature);
  if (!Number.isFinite(temperature)) temperature = 0.78;
  temperature = Math.min(1.2, Math.max(0, temperature));
  let maxTokens = Number(input.max_tokens);
  if (!Number.isFinite(maxTokens)) maxTokens = 700;
  maxTokens = Math.min(1600, Math.max(64, Math.round(maxTokens)));
  let responseFormat;
  if (input.response_format !== undefined && input.response_format !== null) {
    if (input.response_format && input.response_format.type === 'json_object') responseFormat = { type: 'json_object' };
    else throw new ApiFailure(400, 'bad_response_format', 'response_format 仅支持 json_object。');
  }
  const body = { model: getModel(), messages, temperature, max_tokens: maxTokens };
  if (responseFormat) body.response_format = responseFormat;
  return body;
}

function cleanMessage(msg, fallback) {
  let s = String(msg || '').replace(/sk-[A-Za-z0-9_\-]+/g, '[redacted]').replace(/\s+/g, ' ').trim();
  return s.slice(0, 220) || fallback;
}

function contentFromUpstream(data) {
  const msg = data && data.choices && data.choices[0] && data.choices[0].message;
  if (!msg) return '';
  if (typeof msg.content === 'string') return msg.content;
  if (Array.isArray(msg.content)) return msg.content.map(function (x) { return typeof x === 'string' ? x : (x && (x.text || x.content)) || ''; }).join('');
  return '';
}

async function callUpstream(chatPayload) {
  if (!hasUpstreamKey()) throw new ApiFailure(503, 'server_not_configured', 'Vercel 上尚未配置 GETAPI_KEY。');
  const base = getBaseUrl();
  if (!/^https:\/\//i.test(base)) throw new ApiFailure(500, 'bad_server_config', 'GETAPI_BASE 必须使用 HTTPS。');
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, UPSTREAM_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + env('GETAPI_KEY') },
      body: JSON.stringify(chatPayload),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === 'AbortError') throw new ApiFailure(504, 'upstream_timeout', '天网AI 上游响应超时，请稍后重试。');
    throw new ApiFailure(502, 'upstream_unreachable', '暂时无法连接天网AI 上游，请稍后重试。');
  }
  clearTimeout(timer);
  const text = await response.text();
  let data = null; try { data = JSON.parse(text); } catch (_) { data = null; }
  if (!response.ok) {
    const upstreamCode = data && data.error && (data.error.code || data.error.type);
    if (response.status === 401 || response.status === 403) throw new ApiFailure(502, 'upstream_auth', 'GetAPI 鉴权失败，请检查 Vercel 环境变量 GETAPI_KEY。');
    if (response.status === 429) throw new ApiFailure(429, 'upstream_rate_limit', 'AI 服务正在限流，请稍后重试。', { 'Retry-After': '20' });
    const detail = cleanMessage(data && data.error && data.error.message, '天网AI 上游返回了错误（HTTP ' + response.status + '）。');
    throw new ApiFailure(502, 'upstream_error', detail);
  }
  const content = contentFromUpstream(data).trim();
  if (!content) throw new ApiFailure(502, 'empty_upstream_response', '天网AI 返回了空白内容。');
  const choice = data.choices && data.choices[0];
  return {
    id: (data && data.id) || ('haavk-' + Date.now()),
    object: 'chat.completion',
    created: (data && data.created) || Math.floor(Date.now() / 1000),
    model: (data && data.model) || getModel(),
    choices: [{ index: 0, message: { role: 'assistant', content: content }, finish_reason: (choice && choice.finish_reason) || 'stop' }],
    usage: (data && data.usage) || undefined
  };
}

function endNoContent(res) { res.statusCode = 204; res.end(); }

module.exports = {
  ApiFailure, DEFAULT_MODEL, getModel, getBaseUrl, hasUpstreamKey, tokenRequired,
  initResponse, sendJson, sendError, newRequestId, checkClientToken, enforceRateLimit,
  readJsonBody, normalizeChatPayload, callUpstream, endNoContent, isAllowedOrigin, env
};
