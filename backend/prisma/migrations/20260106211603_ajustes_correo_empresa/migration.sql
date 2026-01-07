/*
  Warnings:

  - You are about to drop the `credenciales` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `empleados` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `logs_sistemas` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "TipoCorreo" AS ENUM ('CORPORATIVO', 'GMAIL');

-- DropForeignKey
ALTER TABLE "credenciales" DROP CONSTRAINT "credenciales_empleadoId_fkey";

-- DropForeignKey
ALTER TABLE "logs_sistemas" DROP CONSTRAINT "logs_sistemas_empleadoId_fkey";

-- DropForeignKey
ALTER TABLE "usuarios_app" DROP CONSTRAINT "usuarios_app_empleadoId_fkey";

-- DropTable
DROP TABLE "credenciales";

-- DropTable
DROP TABLE "empleados";

-- DropTable
DROP TABLE "logs_sistemas";

-- CreateTable
CREATE TABLE "Empresa" (
    "id" SERIAL NOT NULL,
    "ruc" TEXT NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "dominio" TEXT NOT NULL,
    "logo" TEXT,

    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Empleado" (
    "id" SERIAL NOT NULL,
    "dni" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "telefono" TEXT,
    "cargo" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "estado" "EstadoEmpleado" NOT NULL DEFAULT 'PENDIENTE',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "empresaId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "fechaBaja" TIMESTAMP(3),

    CONSTRAINT "Empleado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Correo" (
    "id" SERIAL NOT NULL,
    "direccion" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "tipo" "TipoCorreo" NOT NULL,
    "esComun" BOOLEAN NOT NULL DEFAULT false,
    "empresaId" INTEGER NOT NULL,
    "empleadoId" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Correo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Credencial" (
    "id" SERIAL NOT NULL,
    "tipo" "TipoAcceso" NOT NULL,
    "cuenta" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "estado" "EstadoAcceso" NOT NULL DEFAULT 'PENDIENTE',
    "empleadoId" INTEGER NOT NULL,
    "correoId" INTEGER,
    "fechaAsignacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Credencial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogSistemas" (
    "id" SERIAL NOT NULL,
    "accion" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adminId" INTEGER,
    "empleadoId" INTEGER NOT NULL,

    CONSTRAINT "LogSistemas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccesoCorreo" (
    "id" SERIAL NOT NULL,
    "correoId" INTEGER NOT NULL,
    "empleadoId" INTEGER NOT NULL,
    "otorgadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccesoCorreo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Empresa_ruc_key" ON "Empresa"("ruc");

-- CreateIndex
CREATE UNIQUE INDEX "Empleado_dni_key" ON "Empleado"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "Correo_direccion_key" ON "Correo"("direccion");

-- CreateIndex
CREATE UNIQUE INDEX "Credencial_correoId_key" ON "Credencial"("correoId");

-- CreateIndex
CREATE UNIQUE INDEX "AccesoCorreo_correoId_empleadoId_key" ON "AccesoCorreo"("correoId", "empleadoId");

-- AddForeignKey
ALTER TABLE "Empleado" ADD CONSTRAINT "Empleado_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correo" ADD CONSTRAINT "Correo_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correo" ADD CONSTRAINT "Correo_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "Empleado"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Credencial" ADD CONSTRAINT "Credencial_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "Empleado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Credencial" ADD CONSTRAINT "Credencial_correoId_fkey" FOREIGN KEY ("correoId") REFERENCES "Correo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogSistemas" ADD CONSTRAINT "LogSistemas_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "Empleado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccesoCorreo" ADD CONSTRAINT "AccesoCorreo_correoId_fkey" FOREIGN KEY ("correoId") REFERENCES "Correo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccesoCorreo" ADD CONSTRAINT "AccesoCorreo_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "Empleado"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios_app" ADD CONSTRAINT "usuarios_app_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "Empleado"("id") ON DELETE CASCADE ON UPDATE CASCADE;
