# Blinkit Product Service

Production-style Node.js Product Microservice for the Blinkit quick-commerce application.

## Setup

1. Create the PostgreSQL database:

```sql
CREATE DATABASE blinkit_product;
```

2. Copy `.env.example` to `.env` and configure PostgreSQL, JWT, and Cloudinary values.
3. Install dependencies and generate Prisma Client:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

The service runs on `http://localhost:4002` by default.

## Authorization

JWT access tokens must contain `sub`, `role`, `type: "access"`, and be signed with the same `ACCESS_TOKEN_SECRET`, issuer, and audience used by Auth Service. Read APIs are public. Create, update, delete, activation, category, brand, and variant mutation APIs require `ADMIN`.

## Image Upload

Category, brand, and variant endpoints accept `multipart/form-data` with a single `image`/`logo` file field. Cloudinary credentials are required. JSON requests may instead provide an existing `image` or `logo` URL.

## API Routes

- `POST /api/products`
- `GET /api/products`
- `GET /api/products/search?q=milk`
- `GET /api/products/:id`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`
- `PATCH /api/products/:id/status`
- `POST /api/categories`
- `GET /api/categories`
- `GET /api/categories/:id`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
- `POST /api/brands`
- `GET /api/brands`
- `GET /api/brands/:id`
- `PATCH /api/brands/:id`
- `DELETE /api/brands/:id`
- `POST /api/products/:productId/variants`
- `GET /api/products/:productId/variants`
- `PATCH /api/variants/:variantId`
- `DELETE /api/variants/:variantId`

## Search and Filters

`GET /api/products` supports `categoryId`, `brandId`, `productType`, `isActive`, `page`, `limit`, `sortBy`, and `sortOrder`.

`GET /api/products/search` supports `q`, `categoryId`, `brandId`, `productType`, `minPrice`, `maxPrice`, `page`, `limit`, `sortBy`, and `sortOrder`.
