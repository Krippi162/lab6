// Єдиний формат помилки для всіх операцій: { error: { code, message } }
class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const badRequest = (msg) => new ApiError(400, 'VALIDATION_ERROR', msg);
const conflict = (msg) => new ApiError(409, 'ALIAS_TAKEN', msg);
const notFound = (code) => new ApiError(404, 'NOT_FOUND', `Link '${code}' not found`);

// Middleware обробки помилок (4 аргументи) — реєструється останнім
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  // Невалідний JSON у тілі запиту (помилка від express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Request body is not valid JSON' } });
  }
  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}

module.exports = { ApiError, badRequest, conflict, notFound, errorHandler };
