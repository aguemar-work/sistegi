/*
  Warnings:

  - You are about to drop the column `fechaRegistro` on the `empleados` table. All the data in the column will be lost.
  - You are about to drop the `correos_comunes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `cuentas_sistema` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `actualizadoEn` to the `empleados` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "EstadoEmpleado" AS ENUM ('PENDIENTE', 'ACTIVO', 'BAJA');

-- CreateEnum
CREATE TYPE "EstadoAcceso" AS ENUM ('PENDIENTE', 'PROVISIONADO');

-- CreateEnum
CREATE TYPE "TipoAcceso" AS ENUM ('ACTIVE_DIRECTORY', 'CORREO_CORPORATIVO', 'GMAIL_PERSONAL', 'CORREO_COMUN', 'ZEROTIER', 'BITRIX24');

-- DropForeignKey
ALTER TABLE "correos_comunes" DROP CONSTRAINT "correos_comunes_empleadoId_fkey";

-- DropForeignKey
ALTER TABLE "cuentas_sistema" DROP CONSTRAINT "cuentas_sistema_empleadoId_fkey";

-- AlterTable
ALTER TABLE "empleados" DROP COLUMN "fechaRegistro",
ADD COLUMN     "actualizadoEn" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "estado" "EstadoEmpleado" NOT NULL DEFAULT 'PENDIENTE',
ADD COLUMN     "fechaBaja" TIMESTAMP(3);

-- DropTable
DROP TABLE "correos_comunes";

-- DropTable
DROP TABLE "cuentas_sistema";

-- CreateTable
CREATE TABLE "credenciales" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoAcceso" NOT NULL,
    "cuenta" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "estado" "EstadoAcceso" NOT NULL DEFAULT 'PENDIENTE',
    "empleadoId" INTEGER NOT NULL,
    "fechaAsignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimaModificacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "credenciales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logs_sistemas" (
    "id" SERIAL NOT NULL,
    "accion" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adminId" INTEGER,
    "empleadoId" INTEGER NOT NULL,

    CONSTRAINT "logs_sistemas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "credenciales" ADD CONSTRAINT "credenciales_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "empleados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logs_sistemas" ADD CONSTRAINT "logs_sistemas_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "empleados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
