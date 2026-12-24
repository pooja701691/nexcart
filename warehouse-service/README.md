# Warehouse Service

Microservice for warehouse CRUD and status management.

## Setup

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Default port: `4003`

## Endpoints

All write endpoints require a bearer access token with the `ADMIN` role.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/warehouses` | Create warehouse |
| GET | `/api/warehouses` | List warehouses |
| GET | `/api/warehouses/:id` | Get warehouse |
| PATCH | `/api/warehouses/:id` | Update warehouse |
| DELETE | `/api/warehouses/:id` | Deactivate warehouse |
| PATCH | `/api/warehouses/:id/status` | Change warehouse status |

List query parameters:

- `page`
- `limit`
- `status` (`ACTIVE`, `INACTIVE`, `MAINTENANCE`)
- `isActive` (`true`, `false`)
- `search`
- `city`
