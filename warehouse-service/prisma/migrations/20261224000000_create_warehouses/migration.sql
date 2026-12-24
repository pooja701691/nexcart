CREATE TYPE "warehouse_status" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

CREATE TABLE "warehouses" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "address" TEXT NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "state" VARCHAR(100) NOT NULL,
    "country" VARCHAR(100) NOT NULL DEFAULT 'India',
    "postal_code" VARCHAR(20) NOT NULL,
    "phone" VARCHAR(20),
    "email" VARCHAR(150),
    "status" "warehouse_status" NOT NULL DEFAULT 'ACTIVE',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "warehouses_code_key" ON "warehouses"("code");
CREATE INDEX "warehouses_status_idx" ON "warehouses"("status");
CREATE INDEX "warehouses_is_active_idx" ON "warehouses"("is_active");
CREATE INDEX "warehouses_city_idx" ON "warehouses"("city");
