// Маршрути ресурсу /api/links
const express = require('express');
const repo = require('../repository');
const config = require('../config');
const { generateCode } = require('../codegen');
const { conflict, notFound, ApiError } = require('../errors');
const { validateUrl, validateAlias, checkBody, parseIntParam, RESERVED } = require('../validation');

const router = express.Router();
const MAX_ATTEMPTS = 5;

// Рядок БД -> об'єкт Link зі специфікації
function toDto(row) {
  return {
    code: row.code,
    url: row.url,
    shortUrl: `${config.baseUrl}/${row.code}`,
    clicks: row.clicks,
    createdAt: row.created_at.toISOString(),
  };
}

// POST /api/links — створити
router.post('/', async (req, res) => {
  checkBody(req.body, ['url', 'alias']);
  const url = validateUrl(req.body.url);
  let row;

  if (req.body.alias !== undefined) {
    const alias = validateAlias(req.body.alias);
    if (RESERVED.has(alias.toLowerCase())) throw conflict(`Alias '${alias}' is reserved`);
    row = await repo.insert(alias, url);
    if (!row) throw conflict(`Alias '${alias}' is already taken`);
  } else {
    // При збігу випадкового коду з існуючим — пробуємо ще раз
    for (let i = 0; i < MAX_ATTEMPTS && !row; i++) {
      row = await repo.insert(generateCode(), url);
    }
    if (!row) throw new ApiError(500, 'INTERNAL_ERROR', 'Could not generate a unique code');
  }

  res.status(201).location(`/api/links/${row.code}`).json(toDto(row));
});

// GET /api/links — перелік
router.get('/', async (req, res) => {
  const limit = parseIntParam(req.query.limit, 'limit', 1, 100, 20);
  const offset = parseIntParam(req.query.offset, 'offset', 0, Number.MAX_SAFE_INTEGER, 0);
  const { items, total } = await repo.list(limit, offset);
  res.json({ items: items.map(toDto), total, limit, offset });
});

// GET /api/links/:code — одне посилання
router.get('/:code', async (req, res) => {
  const row = await repo.findByCode(req.params.code);
  if (!row) throw notFound(req.params.code);
  res.json(toDto(row));
});

// PATCH /api/links/:code — змінити оригінальну адресу
router.patch('/:code', async (req, res) => {
  checkBody(req.body, ['url']);
  const url = validateUrl(req.body.url);
  const row = await repo.updateUrl(req.params.code, url);
  if (!row) throw notFound(req.params.code);
  res.json(toDto(row));
});

// DELETE /api/links/:code — видалити
router.delete('/:code', async (req, res) => {
  const deleted = await repo.remove(req.params.code);
  if (!deleted) throw notFound(req.params.code);
  res.status(204).end();
});

module.exports = router;
