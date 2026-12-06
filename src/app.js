// Збирання застосунку Express: middleware і маршрути
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');
const repo = require('./repository');
const linksRouter = require('./routes/links');
const redirectRouter = require('./routes/redirect');
const { errorHandler } = require('./errors');

// Специфікація читається з openapi.yaml під час запуску — єдине джерело правди
const spec = YAML.parse(fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8'));

const app = express();
app.use(express.json());

// Документація
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

// Health check
app.get('/health', async (req, res) => {
  try {
    await repo.ping();
    res.json({ status: 'ok', database: 'up' });
  } catch {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

// API
app.use('/api/links', linksRouter);

// Перехід за коротким кодом — реєструється ПІСЛЯ /docs, /health і /api
app.use('/', redirectRouter);

// Усе інше — 404 у єдиному форматі
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` } });
});

app.use(errorHandler);

module.exports = app;
