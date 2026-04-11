-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "browserName" TEXT,
ADD COLUMN     "browserVersion" TEXT,
ADD COLUMN     "deviceModel" TEXT,
ADD COLUMN     "deviceType" TEXT,
ADD COLUMN     "deviceVendor" TEXT,
ADD COLUMN     "ipAddress" TEXT,
ADD COLUMN     "osName" TEXT,
ADD COLUMN     "osVersion" TEXT,
ADD COLUMN     "userAgent" TEXT;
