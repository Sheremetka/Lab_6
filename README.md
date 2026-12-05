# Лабораторна робота № 6. Сервіс скорочення посилань на Express.js

Сервіс скорочує довгі адреси (`http://localhost:8080/aB3xK9q`), перенаправляє за ними і рахує переходи.
API описане у файлі [`openapi.yaml`](openapi.yaml) (design-first).

Стек: Node.js, Express.js 5, PostgreSQL 17, pg-promise, Docker Compose, Swagger UI.

## Запуск

Потрібні Git і Docker Desktop.

```bash
git clone https://github.com/Sheremetka/Lab_6.git
cd Lab_6
cp .env.sample .env
```

Заповніть `.env`, наприклад:

```
DB_HOST=db
DB_PORT=5432
DB_NAME=shortener
DB_USER=postgres
DB_PASSWORD=придумайте_пароль
APP_PORT=8080
PUBLIC_BASE_URL=http://localhost:8080
```

Запустіть сервер і базу даних:

```bash
docker compose up --build
```

| Адреса | Що там |
|---|---|
| http://localhost:8080/docs | Swagger UI — інтерактивна документація |
| http://localhost:8080/api/health | перевірка стану сервера і бази |
| http://localhost:8080/api/links | API посилань |
| http://localhost:8080/{code} | перехід за коротким посиланням |

## Зупинка

```bash
docker compose down
```

Дані зберігаються в томі `db-data`. Команда `docker compose down --volumes` видаляє том разом з усіма посиланнями.

## Перевірка специфікації

```bash
npx @redocly/cli lint openapi.yaml
```

## Структура

```
openapi.yaml            специфікація API (джерело правди)
initdb.sql              створення таблиці links
compose.yaml            сервіси server і db
Dockerfile              образ сервера
src/server.js           застосунок Express: middleware, маршрути, Swagger UI
src/db.js               підключення до PostgreSQL (pg-promise)
src/links.js            SQL-запити до таблиці links
src/routes/links.js     /api/links
src/routes/health.js    /api/health
src/routes/redirect.js  /{code}
src/validation.js       перевірка тіла запиту, адреси й alias
src/shortcode.js        генерація короткого коду
src/middleware.js       логування, перевірка Content-Type, 404, обробка помилок
src/errors.js           єдиний формат помилки
test.txt                команди curl із Swagger UI
```