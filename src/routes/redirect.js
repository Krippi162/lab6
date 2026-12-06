// GET /:code — перехід за коротким посиланням
const express = require('express');
const repo = require('../repository');
const { notFound } = require('../errors');

const router = express.Router();

router.get('/:code', async (req, res) => {
  const row = await repo.registerClick(req.params.code);
  if (!row) throw notFound(req.params.code);
  // 302: браузер не кешує перенаправлення, тому кожен перехід доходить до сервера
  res.redirect(302, row.url);
});

module.exports = router;
