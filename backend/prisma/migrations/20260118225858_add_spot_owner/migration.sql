-- AlterTable
ALTER TABLE "Parking" ALTER COLUMN "priceMonthly" SET DEFAULT 300.00;

-- AlterTable
ALTER TABLE "Spot" ADD COLUMN     "ownerName" TEXT,
ADD COLUMN     "ownerPhone" TEXT,
ADD COLUMN     "ownerUnit" TEXT;
