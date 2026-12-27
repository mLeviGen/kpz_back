# Звіт з лабораторно-практичних робіт №5–6
## Сироварня — бекенд

**Мета.** Реалізувати пов’язані сутності бази даних курсового проєкту, керування даними через REST API, міграції TypeORM, сервісний шар, валідацію та DTO.

### ЛПР №5. Сутності та REST API

На базі Express, TypeScript, PostgreSQL і TypeORM реалізовано три сутності зі схеми [курсової роботи](https://github.com/mLeviGen/kursovaya2025db).

| Сутність | Основні поля | Призначення |
| --- | --- | --- |
| Supplier | id, name, phone, email, address, rating | Довідник постачальників |
| RawMaterial | id, name, unit, shelfLifeDays, allergenFlag | Довідник сировини |
| Supply | id, supplierId, rawMaterialId, costNumeric, leadTimeDays | Поставка сировини від постачальника |

Зв’язки: Supplier 1 → N Supply та RawMaterial 1 → N Supply. Пара «постачальник — сировина» унікальна. Зовнішні ключі з каскадним видаленням та обмеження цін, рейтингів і термінів зберігання визначені в [міграції](src/orm/migrations/1797192463493-CreateSupplyCatalog.ts). [Класи сутностей](src/orm/entities/catalog) описують поля та реляційні зв’язки TypeORM.

| Ресурс | Створення | Читання | Оновлення | Видалення |
| --- | --- | --- | --- | --- |
| /v1/suppliers | POST / | GET /, GET /:id | PUT /:id, PATCH /:id | DELETE /:id |
| /v1/raw-materials | POST / | GET /, GET /:id | PUT /:id, PATCH /:id | DELETE /:id |
| /v1/supplies | POST / | GET /, GET /:id | PUT /:id, PATCH /:id | DELETE /:id |

Маршрути реалізовано у [catalog.ts](src/routes/v1/catalog.ts). Для виконання операцій потрібен чинний JWT та роль адміністратора. Для запуску міграцій після налаштування БД використовується `npm run migration:run`. Під час попереднього тестування міграції були застосовані: API зберіг і повернув пов’язані записи в PostgreSQL.

### ЛПР №6. Архітектура та валідація

| Шар | Відповідальність | Реалізація |
| --- | --- | --- |
| Middleware | Перевіряє JWT, роль, типи та обмеження вхідних даних | [validation/catalog.ts](src/middleware/validation/catalog.ts) |
| Controller | Викликає сервіс, виконує перетворення в DTO, формує HTTP-відповідь | [controllers/catalog.ts](src/controllers/catalog.ts) |
| Service | Реалізує CRUD, завантаження зв’язків та обробку конфліктів | [CatalogService.ts](src/services/CatalogService.ts), [SupplyService.ts](src/services/SupplyService.ts) |
| Repository | Доступ до таблиць через TypeORM | Репозиторії, отримані сервісом через getRepository |

Фрагмент middleware: помилка валідації передається до обробника помилок шаблону зі статусом 400.

```ts
if (errors.length) {
  return next(new CustomError(400, 'Validation', 'Check the submitted fields', null, null, errors));
}
req.body = validated;
return next();
```

Сервіс поставок використовує базовий CRUD-сервіс і завантажує обидва зв’язки:

```ts
export class SupplyService extends CatalogService<Supply> {
  constructor() {
    super(Supply, 'Supply', ['supplier', 'rawMaterial']);
  }
}
```

[ResponseDTO](src/dto/catalog.ts) задає публічну структуру відповіді, а не повертає сутність напряму.

```ts
export class SupplyResponseDTO {
  readonly id: string;
  readonly costNumeric: string;
  readonly leadTimeDays: number | null;
  readonly supplier: SupplierResponseDTO;
  readonly rawMaterial: RawMaterialResponseDTO;

  constructor(supply: Supply) {
    this.id = supply.id;
    this.costNumeric = supply.costNumeric;
    this.leadTimeDays = supply.leadTimeDays;
    this.supplier = new SupplierResponseDTO(supply.supplier);
    this.rawMaterial = new RawMaterialResponseDTO(supply.rawMaterial);
  }
}
```

### Результати тестування

Імпортована [колекція Postman](postman/Cheese_Supplies.postman_collection.json) містить запити CRUD, перевірки зв’язків, валідації, конфлікту унікальності та каскадного видалення. Збережений [прогін Newman](docs/postman-run.txt): 24 запити, 35 успішних перевірок, 0 невдалих. [Приклади JSON](docs/api-responses.json).

27.12.2026 створено навчальні записи: постачальник №6, сировина №5, поставка №9. Запит `GET http://localhost:4000/v1/supplies/9` повернув `200 OK`, у JSON присутні вкладені `supplier` та `rawMaterial`.

![Postman — успішний GET поставки, 200 OK](docs/postman-supply-200.png)

Запит `POST http://localhost:4000/v1/supplies` із `costNumeric: "-1"` повернув `400 Bad Request` із конкретною помилкою поля. Некоректний запис не створено.

![Postman — помилка валідації ціни, 400 Bad Request](docs/postman-price-400.png)

**Висновок.** Реалізовано три пов’язані сутності, REST API, розділення відповідальності, middleware і контрольовані DTO. Успішне отримання реляційних даних і відхилення некоректної ціни підтверджені фактичними запитами.

### Підсумкова перевірка від 27.12.2026

Таблиці PostgreSQL: `supplier`, `raw_material`, `supply`. Міграції й початкове наповнення успішно застосовано до чистої тестової БД. Через `pg_constraint` перевірено зовнішні ключі `supply.supplier_id → supplier.id` та `supply.raw_material_id → raw_material.id`, обидва з `ON DELETE CASCADE`.

Повторний [фактичний прогін Newman](docs/final-newman-2026-12-27.txt): 24 запити, 35 успішних перевірок, 0 невдалих. Перевірено CRUD усіх сутностей, валідацію, унікальність, вкладені DTO та каскадне видалення.

У файлі `validation/catalog.ts` використано бібліотеку `validator` (`isLength`, `isEmail`) і штатний обробник `CustomError` Express-бойлерплейту. Для запуску потрібен Node.js 22; HTTP-сервер очікує готовності з’єднання з PostgreSQL.

Приклад методу спільного сервісу:

```ts
async findOne(id: Entity['id']): Promise<Entity> {
  const entity = await this.repository.findOne(id, { relations: this.relations });
  if (!entity) throw this.notFound();
  return entity;
}
```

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

Дочекайтеся `accepting connections` перед міграціями. API: `http://localhost:4000/v1`. Для POST `/auth/login` використовуйте навчальні дані `admin@admin.com` / `pass1`. Прогін колекції: `npx newman run ./postman/Cheese_Supplies.postman_collection.json`. Фронтенд розташований у самостійному репозиторії `kpz_front`. Тестування 27.12: 24/24 запитів та 35/35 перевірок на Node 22.24.0.
