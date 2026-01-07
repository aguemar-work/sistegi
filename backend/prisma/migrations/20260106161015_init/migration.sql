-- CreateTable
CREATE TABLE "empleados" (
    "id" SERIAL NOT NULL,
    "dni" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "telefono" TEXT,
    "cargo" TEXT NOT NULL,
    "empresa" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "empleados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cuentas_sistema" (
    "id" SERIAL NOT NULL,
    "sistema" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "emailAsociado" TEXT,
    "empleadoId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provisionada" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "cuentas_sistema_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "correos_comunes" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "descripcion" TEXT,
    "empleadoId" INTEGER NOT NULL,

    CONSTRAINT "correos_comunes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios_app" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "empleadoId" INTEGER NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'TI',
    "fechaRegistro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_app_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "empleados_dni_key" ON "empleados"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "cuentas_sistema_sistema_usuario_key" ON "cuentas_sistema"("sistema", "usuario");

-- CreateIndex
CREATE UNIQUE INDEX "cuentas_sistema_sistema_emailAsociado_key" ON "cuentas_sistema"("sistema", "emailAsociado");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_app_username_key" ON "usuarios_app"("username");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_app_empleadoId_key" ON "usuarios_app"("empleadoId");

-- AddForeignKey
ALTER TABLE "cuentas_sistema" ADD CONSTRAINT "cuentas_sistema_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "empleados"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "correos_comunes" ADD CONSTRAINT "correos_comunes_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "empleados"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios_app" ADD CONSTRAINT "usuarios_app_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "empleados"("id") ON DELETE CASCADE ON UPDATE CASCADE;
