-- AlterTable
ALTER TABLE "Spot" ADD COLUMN     "availableFrom" TIMESTAMP(3),
ADD COLUMN     "availableUntil" TIMESTAMP(3),
ADD COLUMN     "customPriceDaily" DOUBLE PRECISION,
ADD COLUMN     "customPriceMonthly" DOUBLE PRECISION,
ADD COLUMN     "isRentable" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "status" SET DEFAULT 'BLOCKED';
