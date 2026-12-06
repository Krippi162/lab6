# Лабораторна робота № 6 — сервіс скорочення посилань

Express.js 5 + PostgreSQL + Docker, API описане в `openapi.yaml` (design-first).

## Запуск з нуля

```bash
git clone https://github.com/Krippi162/lab6.git
cd lab6
cp .env.sample .env        # впишіть свій пароль у POSTGRES_PASSWORD
docker compose up --build
```

- Swagger UI: http://localhost:8080/docs
- Health check: http://localhost:8080/health
- API: http://localhost:8080/api/links
- Перехід: http://localhost:8080/{code}

## Зупинка

```bash
docker compose down            # дані зберігаються в томі pgdata
docker compose down --volumes  # повне видалення даних
```

## Перевірка специфікації

```bash
npx @redocly/cli lint openapi.yaml
```
