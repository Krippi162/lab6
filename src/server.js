// Точка входу
const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
  console.log(`Swagger UI: ${config.baseUrl}/docs`);
});
