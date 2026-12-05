const { ApiError, sendError } = require('./errors');

function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(req.method, req.originalUrl, res.statusCode, `${Date.now() - start}ms`);
  });
  next();
}

function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Очікується Content-Type: application/json');
  }
  next();
}

function notFound(req, res) {
  sendError(res, 404, 'NOT_FOUND', `Шлях ${req.method} ${req.path} не існує`);
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err instanceof ApiError) {
    return sendError(res, err.status, err.code, err.message);
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Тіло запиту не є коректним JSON');
  }
  if (err.type === 'entity.too.large') {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Тіло запиту завелике');
  }
  if (err.type === 'charset.unsupported' || err.type === 'encoding.unsupported') {
    return sendError(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Непідтримуване кодування тіла запиту');
  }
  console.error(err);
  sendError(res, 500, 'INTERNAL_ERROR', 'Внутрішня помилка сервера');
}

module.exports = { logger, requireJson, notFound, errorHandler };