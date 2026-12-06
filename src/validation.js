// Перевірка вхідних даних
const { badRequest } = require('./errors');

const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const MAX_URL_LENGTH = 2048;
// Шляхи сервера, які не можна використовувати як короткі коди
const RESERVED = new Set(['api', 'docs', 'health', 'favicon.ico']);

function checkBody(body, allowed) {
  if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('Request body must be a JSON object (Content-Type: application/json)');
  }
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) throw badRequest(`Unknown field '${key}'`);
  }
}

function validateUrl(value) {
  if (typeof value !== 'string' || value.length === 0) {
    throw badRequest("Field 'url' is required and must be a string");
  }
  if (value.length > MAX_URL_LENGTH) {
    throw badRequest(`Field 'url' must be at most ${MAX_URL_LENGTH} characters`);
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw badRequest("Field 'url' must be a valid http(s) URL");
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw badRequest("Field 'url' must use http or https protocol");
  }
  return parsed.href;
}

function validateAlias(value) {
  if (typeof value !== 'string' || !ALIAS_RE.test(value)) {
    throw badRequest("Field 'alias' must be 3-32 characters: letters, digits, '_' or '-'");
  }
  return value;
}

function parseIntParam(value, name, min, max, def) {
  if (value === undefined) return def;
  if (!/^\d+$/.test(value)) throw badRequest(`Query parameter '${name}' must be an integer`);
  const n = Number(value);
  if (n < min || n > max) throw badRequest(`Query parameter '${name}' must be between ${min} and ${max}`);
  return n;
}

module.exports = { validateUrl, validateAlias, checkBody, parseIntParam, RESERVED };
