const { ApiError } = require('./errors');

const CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED_CODES = new Set(['api', 'docs']);
const MAX_URL_LENGTH = 2048;

function validationError(message) {
  return new ApiError(400, 'VALIDATION_ERROR', message);
}

function checkBody(body, allowedFields) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw validationError('Тіло запиту має бути JSON-об\'єктом');
  }
  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      throw validationError(`Невідоме поле: ${field}`);
    }
  }
}

function validateTargetUrl(value, serviceHosts) {
  if (value === undefined) {
    throw validationError('Поле url обов\'язкове');
  }
  if (typeof value !== 'string' || value.length > MAX_URL_LENGTH) {
    throw validationError(`Поле url має бути рядком до ${MAX_URL_LENGTH} символів`);
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw validationError('Поле url має бути абсолютною адресою http(s)');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw validationError('Поле url має бути абсолютною адресою http(s)');
  }
  if (parsed.username || parsed.password) {
    throw validationError('Адреса не може містити ім\'я користувача чи пароль');
  }
  if (serviceHosts.includes(parsed.host)) {
    throw validationError('Адреса не може вести на сам сервіс скорочення');
  }

  return parsed.href;
}

function validateAlias(value) {
  if (typeof value !== 'string' || !CODE_PATTERN.test(value)) {
    throw validationError('Alias має містити 3–32 символи: A-Z, a-z, 0-9, _ або -');
  }
  if (RESERVED_CODES.has(value.toLowerCase())) {
    throw validationError(`Alias "${value}" зарезервований`);
  }
  return value;
}

module.exports = { checkBody, validateTargetUrl, validateAlias };