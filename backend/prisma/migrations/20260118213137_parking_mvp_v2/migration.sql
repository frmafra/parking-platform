/*
  Warnings:

  - The values [ACTIVE] on the enum `BookingStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `autoRenew` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `cancelledAt` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `code` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `commissionRate` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `monthlyPrice` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `parkingSpaceId` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `tenantId` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleId` on the `bookings` table. All the data in the column will be lost.
  - You are about to drop the column `bankAccount` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `bankAgency` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `bankName` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `cpf` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `emailVerified` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `pixKey` on the `users` table. All the data in the column will be lost.
  - You are about to drop the `condominiums` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `parking_spaces` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `payments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `vehicles` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `parkingId` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `spotId` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Made the column `endDate` on table `bookings` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "SpotType" AS ENUM ('REGULAR', 'VIP', 'HANDICAPPED', 'ELECTRIC');

-- CreateEnum
CREATE TYPE "SpotStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE');

-- AlterEnum
BEGIN;
CREATE TYPE "BookingStatus_new" AS ENUM ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED');
ALTER TABLE "bookings" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "bookings" ALTER COLUMN "status" TYPE "BookingStatus_new" USING ("status"::text::"BookingStatus_new");
ALTER TYPE "BookingStatus" RENAME TO "BookingStatus_old";
ALTER TYPE "BookingStatus_new" RENAME TO "BookingStatus";
DROP TYPE "BookingStatus_old";
ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'CONFIRMED';
COMMIT;

-- DropForeignKey
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_parkingSpaceId_fkey";

-- DropForeignKey
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "condominiums" DROP CONSTRAINT "condominiums_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "parking_spaces" DROP CONSTRAINT "parking_spaces_condominiumId_fkey";

-- DropForeignKey
ALTER TABLE "payments" DROP CONSTRAINT "payments_bookingId_fkey";

-- DropForeignKey
ALTER TABLE "vehicles" DROP CONSTRAINT "vehicles_ownerId_fkey";

-- DropIndex
DROP INDEX "bookings_code_key";

-- DropIndex
DROP INDEX "bookings_parkingSpaceId_idx";

-- DropIndex
DROP INDEX "bookings_tenantId_idx";

-- DropIndex
DROP INDEX "users_cpf_idx";

-- DropIndex
DROP INDEX "users_cpf_key";

-- DropIndex
DROP INDEX "users_email_idx";

-- AlterTable
ALTER TABLE "bookings" DROP COLUMN "autoRenew",
DROP COLUMN "cancelledAt",
DROP COLUMN "code",
DROP COLUMN "commissionRate",
DROP COLUMN "monthlyPrice",
DROP COLUMN "parkingSpaceId",
DROP COLUMN "tenantId",
DROP COLUMN "vehicleId",
ADD COLUMN     "parkingId" TEXT NOT NULL,
ADD COLUMN     "paymentId" TEXT,
ADD COLUMN     "price" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "spotId" TEXT NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'CONFIRMED',
ALTER COLUMN "endDate" SET NOT NULL;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "bankAccount",
DROP COLUMN "bankAgency",
DROP COLUMN "bankName",
DROP COLUMN "cpf",
DROP COLUMN "emailVerified",
DROP COLUMN "pixKey",
ADD COLUMN     "tenantId" TEXT,
ALTER COLUMN "status" SET DEFAULT 'ACTIVE';

-- DropTable
DROP TABLE "condominiums";

-- DropTable
DROP TABLE "parking_spaces";

-- DropTable
DROP TABLE "payments";

-- DropTable
DROP TABLE "vehicles";

-- DropEnum
DROP TYPE "ParkingSpaceStatus";

-- DropEnum
DROP TYPE "ParkingSpaceType";

-- DropEnum
DROP TYPE "PaymentMethod";

-- DropEnum
DROP TYPE "PaymentStatus";

-- CreateTable
CREATE TABLE "tenants" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parkings" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "totalSpots" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parkings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spots" (
    "id" TEXT NOT NULL,
    "parkingId" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "type" "SpotType" NOT NULL DEFAULT 'REGULAR',
    "status" "SpotStatus" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "spots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tenants_cnpj_key" ON "tenants"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "parkings_tenantId_name_key" ON "parkings"("tenantId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "spots_number_key" ON "spots"("number");

-- CreateIndex
CREATE UNIQUE INDEX "spots_parkingId_number_key" ON "spots"("parkingId", "number");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parkings" ADD CONSTRAINT "parkings_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spots" ADD CONSTRAINT "spots_parkingId_fkey" FOREIGN KEY ("parkingId") REFERENCES "parkings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_spotId_fkey" FOREIGN KEY ("spotId") REFERENCES "spots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_parkingId_fkey" FOREIGN KEY ("parkingId") REFERENCES "parkings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
