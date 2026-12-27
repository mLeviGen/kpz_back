## Запуск у Windows

Потрібні Node.js 22.13+ (гілка 22), Docker Desktop і npm. У PowerShell:

```powershell
Copy-Item .env.example .env
$secret = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$p = (Resolve-Path .env).Path
$s = [IO.File]::ReadAllText($p) -replace '(?m)^JWT_SECRET=.*$', "JWT_SECRET=$secret"
[IO.File]::WriteAllText($p, $s, [System.Text.UTF8Encoding]::new($false))
docker compose -p cheese-supplies -f docker-compose.yml -f docker-compose.dev.yml up -d db_postgres
docker compose -p cheese-supplies -f docker-compose.yml -f docker-compose.dev.yml exec db_postgres pg_isready -U cheese_lab -d cheese_lab
npm ci
npm run migration:run
npm run seed:run
npm run dev
```

Дочекайтеся `accepting connections` перед міграціями. API: `http://localhost:4000/v1`. Для POST `/auth/login` використовуйте навчальні дані `admin@admin.com` / `pass1`. Імпортуйте колекцію Postman з папки postman. Фронтенд розташований у самостійному репозиторії `kpz_front`.
