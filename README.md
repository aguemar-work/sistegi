# 📋 SIGETI - Sistema de Gestión de Usuarios TI

## 🚀 Descripción General

**SIGETI** (Sistema de Gestión TI) es una plataforma web centralizada diseñada para equipos de Tecnología de la Información. Su objetivo principal es **automatizar y estandarizar el ciclo de vida completo de los empleados**, desde el registro inicial hasta la gestión de credenciales en múltiples sistemas.

### ¿Qué hace SIGETI?

El sistema permite a los administradores TI:
- ✅ Registrar empleados con sus datos maestros (DNI, nombres, cargo, área)
- ✅ Gestionar múltiples empresas y sus dominios de correo
- ✅ Asignar y generar automáticamente credenciales para diversos sistemas
- ✅ Controlar el estado de provisión de cuentas (Pendiente/Provisionado)
- ✅ Gestionar correos corporativos, Gmail personales y correos comunes compartidos
- ✅ Realizar auditoría completa de todas las acciones mediante logs

### ¿Cómo lo hace?

**SIGETI** opera en dos fases principales:

1. **Registro Maestro** (Estado: PENDIENTE): Se crea el registro básico del empleado sin credenciales
2. **Activación** (Estado: ACTIVO): Se generan automáticamente las credenciales según los sistemas seleccionados

El sistema incluye:
- **Generación automática de usuarios** con detección de colisiones (ej: `jperez`, `jperez1`, `jperezm`)
- **Generación de contraseñas seguras** (formato: 10 mayúsculas/números + @ + 1 minúscula)
- **Validación de dominios** y verificación de propiedad por empresa
- **Soft delete** para mantener historial de empleados dados de baja

### ¿Por qué existe?

Este sistema resuelve problemas comunes en equipos TI:
- ❌ Falta de centralización de información de usuarios
- ❌ Procesos manuales propensos a errores
- ❌ Dificultad para rastrear qué sistemas tienen acceso los usuarios
- ❌ Falta de auditoría y trazabilidad
- ❌ Duplicación de esfuerzos al crear cuentas en múltiples sistemas

---

## 🛠️ Stack Tecnológico

### **Frontend** (Arquitectura Modular)
- **Framework**: React 19 con TypeScript
- **Build Tool**: Vite 7
- **Estilos**: Tailwind CSS 3 (con paleta de colores personalizada)
- **Componentes UI**: Headless UI 2, Lucide React (íconos)
- **Gestión de Formularios**: React Hook Form 7 + Zod 4 (validación estricta)
- **Tablas Avanzadas**: TanStack Table 8 (paginación, ordenamiento, filtrado, búsqueda)
- **Notificaciones**: Sonner 2 (toast notifications)
- **Enrutamiento**: React Router DOM 7
- **Cliente HTTP**: Axios 1

### **Backend** (API REST)
- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **ORM**: Prisma 6 (migraciones versionadas)
- **Base de Datos**: PostgreSQL
- **Seguridad**: 
  - CORS configurado
  - Bcrypt (preparado para hashing de contraseñas)
  - JSON Web Tokens (JWT - preparado para autenticación)
- **Utilidades**: DNS (validación de dominios MX)

---

## 🏗️ Arquitectura del Proyecto

El proyecto sigue una **arquitectura limpia y modular** (separation of concerns) para facilitar la escalabilidad y el mantenimiento.

### **Estructura de Directorios Frontend**
```
frontend/src/
├── components/
│   ├── layout/          # Componentes de estructura (Sidebar, Header, DashboardLayout)
│   ├── ui/              # Componentes base reutilizables (Button, Input, Modal, Badge, DataTable, etc.)
│   ├── users/           # Componentes específicos de usuarios (UserFormModal, EditUserModal, ViewUserModal, columns)
│   └── sistemas/        # Componentes de sistemas (CreateCompanyModal, CreateCommonEmailModal)
├── lib/                 # Utilidades generales (cn, class merge)
├── pages/               # Vistas principales (UsersPage, SistemasPage)
├── services/            # Capa de comunicación con la API
│   ├── api/
│   │   ├── client.ts    # Configuración base de Axios
│   │   └── usuarioApi.js
│   ├── userService.ts   # Servicios de usuarios
│   ├── empresaService.ts
│   └── correoService.ts
└── types/               # Definiciones de tipos TypeScript compartidos
```

### **Estructura Backend**
```
backend/src/
├── controllers/         # Lógica de negocio
│   ├── empleadoController.js    # CRUD empleados + activación + bajas
│   ├── empresaController.js     # CRUD empresas + validación dominios
│   └── correoController.js      # Gestión correos comunes + asignaciones
├── routes/              # Definición de endpoints REST
│   ├── usuarioRoutes.js
│   ├── empresaRoutes.js
│   └── correoRoutes.js
├── utils/               # Utilidades compartidas
│   └── generators.js    # Generación usuarios, contraseñas, normalización
├── prisma/              # Esquema de la base de datos y migraciones
│   ├── schema.prisma
│   └── migrations/
└── server.js            # Punto de entrada y configuración del servidor
```

---

## 🚦 Flujo de Trabajo Detallado

### **1. Registro de Empleado (Estado: PENDIENTE)**

**Frontend:**
- El administrador accede a la página de Usuarios
- Hace clic en "Nuevo Empleado"
- Completa el formulario con:
  - DNI (validado por unicidad)
  - Nombres y apellidos
  - Teléfono (opcional)
  - Cargo y Área
  - Empresa (selección de lista)
  
**Backend:**
- Valida que el DNI no esté registrado y activo
- Si el DNI existe pero está inactivo → Reactiva automáticamente
- Crea registro en tabla `Empleado` con estado `PENDIENTE`
- Registra log en `LogSistemas`

**Opciones del Usuario:**
- **"Guardar"**: Solo crea el registro maestro (PENDIENTE)
- **"Guardar y Activar"**: Crea el registro y genera credenciales automáticamente

### **2. Activación de Empleado (Estado: ACTIVO)**

**Cuando se activa un empleado:**

1. **Generación de Usuario Base:**
   - Se genera automáticamente el username corporativo
   - Formato: `[inicial_nombre][apellido_paterno]` (ej: `jperez`)
   - Si hay colisión, agrega sufijos: `jperezm` (con inicial materna) o `jperez1`, `jperez2`
   - Máximo 50 intentos antes de fallar

2. **Sistemas que se pueden activar:**
   - ✅ **Active Directory** (siempre se crea)
   - ✅ **Correo Corporativo** (autogenerado o personalizado)
   - ✅ **Gmail Personal** (autogenerado o personalizado)
   - ✅ **ZeroTier** (VPN)
   - ✅ **Bitrix24** (CRM)

3. **Generación de Credenciales:**
   - **Contraseñas**: Formato seguro `[10 MAYÚS/NÚM]@[1 minúscula]` (ej: `XJ82K9L1P0@a`)
   - **Correos corporativos**: Valida que el dominio pertenezca a una empresa registrada
   - Todas las credenciales se crean con estado `PENDIENTE`

4. **Actualización:**
   - Cambia estado del empleado a `ACTIVO`
   - Crea registros en `Credencial` y `Correo` según corresponda
   - Registra log de activación

### **3. Gestión de Correos Comunes**

- Los administradores pueden crear correos compartidos (ej: `ventas@empresa.com`)
- Asignar múltiples empleados con acceso a estos correos (relación M:N)
- Visualizar quiénes tienen acceso a cada correo común

### **4. Visualización y Consulta**

- **Tabla de usuarios** con:
  - Estado (PENDIENTE/ACTIVO/BAJA) mediante badges
  - Badges de sistemas activos (AD, CORP, GMAIL, etc.)
  - Acciones: Ver detalles, Editar, Dar de baja
- **Vista detallada** muestra todas las credenciales con contraseñas (para provisión manual)

---

## 💾 Modelo de Datos (Prisma Schema)

### **Entidades Principales**

#### **Empresa**
```prisma
- id, ruc (único), razónSocial, dominio, logo
- Relación 1:N con Empleado y Correo
```

#### **Empleado**
```prisma
- id, dni (único), nombres, apellidos, telefono
- cargo, area, estado (PENDIENTE/ACTIVO/BAJA)
- activo (soft delete), empresaId
- fechaBaja, creadoEn, actualizadoEn
- Relaciones:
  * 1:N con Credencial
  * 1:N con Correo (correos propios)
  * M:N con Correo (accesos a correos comunes vía AccesoCorreo)
  * 1:1 con UsuarioApp (credenciales para login en SIGETI)
  * 1:N con LogSistemas
```

#### **Correo**
```prisma
- id, direccion (única), password (encriptada), tipo (CORPORATIVO/GMAIL)
- esComun (boolean), empresaId, empleadoId (nullable)
- Relaciones:
  * Pertenece a una Empresa
  * Puede estar asignado a un Empleado (si no es común)
  * M:N con Empleado (vía AccesoCorreo si es común)
```

#### **Credencial**
```prisma
- id, tipo (ACTIVE_DIRECTORY, CORREO_CORPORATIVO, GMAIL_PERSONAL, ZEROTIER, BITRIX24, etc.)
- cuenta, password, estado (PENDIENTE/PROVISIONADO)
- empleadoId, correoId (opcional, si está vinculada a un Correo)
- fechaAsignacion
```

#### **AccesoCorreo** (Tabla de relación M:N)
```prisma
- id, correoId, empleadoId
- otorgadoEn
- Permite que múltiples empleados accedan a un correo común
```

#### **LogSistemas**
```prisma
- id, accion, descripcion, fecha
- empleadoId, adminId (nullable)
- Auditoría completa de acciones (CREACIÓN, ACTUALIZACIÓN, BAJA, etc.)
```

#### **UsuarioApp**
```prisma
- id, username (único), passwordHash, rol
- empleadoId (único)
- Credenciales para que los empleados de TI accedan al sistema SIGETI
```

---

## 🔧 Instalación y Puesta en Marcha

### Prerrequisitos
- Node.js v18 o superior
- PostgreSQL 12+ (corriendo localmente o en servidor remoto)
- npm o yarn

### 1. Configuración del Backend

```bash
cd backend
npm install
```

**Configurar Variables de Entorno (.env):**
```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/sigeti_db"
PORT=5000
JWT_SECRET="tu_secret_key_super_segura" # Para futura autenticación
```

**Inicializar Base de Datos:**
```bash
# Generar Prisma Client
npx prisma generate

# Ejecutar migraciones existentes
npx prisma migrate deploy

# O crear nueva migración (desarrollo)
npx prisma migrate dev --name init
```

**Iniciar Servidor:**
```bash
npm run dev  # Desarrollo (con nodemon)
# o
npm start    # Producción
```

El servidor estará disponible en `http://localhost:5000`

### 2. Configuración del Frontend

```bash
cd frontend
npm install
```

**Configurar API URL (si es necesario):**
Editar `frontend/src/services/api/client.ts` para cambiar la URL base si el backend está en otro puerto.

**Iniciar Servidor de Desarrollo:**
```bash
npm run dev
```

El dashboard estará disponible en `http://localhost:5173`

**Build para Producción:**
```bash
npm run build
npm run preview  # Preview del build
```

---

## 🔌 API Reference Completa

### **Usuarios/Empleados**

#### `GET /api/usuarios`
Obtiene el listado completo de empleados activos con sus credenciales y correos asociados.

**Response:**
```json
[
  {
    "id": 1,
    "dni": "12345678",
    "nombres": "Juan",
    "apellidos": "Pérez",
    "cargo": "Desarrollador",
    "area": "Tecnología",
    "estado": "ACTIVO",
    "empresa": { "id": 1, "razonSocial": "TechCorp", "dominio": "techcorp.com" },
    "credenciales": [
      {
        "id": 1,
        "tipo": "ACTIVE_DIRECTORY",
        "cuenta": "jperez",
        "estado": "PENDIENTE"
      }
    ]
  }
]
```

#### `POST /api/usuarios`
Crea un nuevo empleado en estado PENDIENTE.

**Body:**
```json
{
  "dni": "12345678",
  "nombres": "Juan",
  "apellidos": "Pérez",
  "telefono": "987654321",
  "cargo": "Desarrollador",
  "empresaId": 1,
  "area": "Tecnología"
}
```

#### `PUT /api/usuarios/:id`
Actualiza los datos maestros de un empleado.

#### `POST /api/usuarios/:id/activar`
Genera credenciales automáticamente para los sistemas seleccionados.

**Body:**
```json
{
  "sistemas": ["ACTIVE_DIRECTORY", "CORREO_CORPORATIVO", "ZEROTIER"],
  "correosCorporativos": ["jperez@techcorp.com"],
  "correosGmail": ["desarrollador.techcorp.01@gmail.com"]
}
```

#### `DELETE /api/usuarios/:id`
Da de baja un empleado (soft delete). Cambia estado a BAJA y marca `activo = false`.

---

### **Empresas**

#### `GET /api/empresas`
Lista todas las empresas registradas.

#### `POST /api/empresas`
Crea una nueva empresa.

**Body:**
```json
{
  "ruc": "20123456789",
  "razonSocial": "TechCorp S.A.",
  "dominio": "techcorp.com",
  "logo": "https://..."
}
```

#### `GET /api/empresas/:id/sugerencia-email?nombres=Juan&apellidos=Pérez`
Genera una sugerencia de email corporativo verificando colisiones.

**Response:**
```json
{
  "sugerencia": "jperez@techcorp.com",
  "isModified": false,
  "original": "jperez@techcorp.com"
}
```

#### `GET /api/empresas/:id/validar-dominio`
Valida un dominio verificando registros MX en DNS.

---

### **Correos Comunes**

#### `GET /api/correos/comunes`
Lista todos los correos comunes con sus accesos asociados.

#### `POST /api/correos/comunes`
Crea un nuevo correo común.

**Body:**
```json
{
  "empresaId": 1,
  "direccion": "ventas@techcorp.com",
  "password": "ABC123@x"
}
```

#### `POST /api/correos/:id/asignar`
Asigna acceso de un correo común a múltiples empleados.

**Body:**
```json
{
  "empleadoIds": [1, 2, 3]
}
```

---

## ✨ Características Destacadas

### **Seguridad y Calidad**
- ✅ **Validación bidireccional**: Frontend (Zod) + Backend (validaciones manuales)
- ✅ **Contraseñas seguras**: Generación automática con formato específico
- ✅ **Normalización de strings**: Eliminación de tildes y caracteres especiales
- ✅ **Detección de colisiones**: Sistema inteligente de generación de usuarios únicos
- ✅ **Soft delete**: Mantiene historial sin eliminar datos
- ✅ **Auditoría completa**: Logs de todas las acciones críticas

### **Experiencia de Usuario**
- ✅ **Diseño moderno**: Interfaz limpia y responsiva con Tailwind CSS
- ✅ **Accesibilidad**: Componentes basados en Headless UI (WAI-ARIA)
- ✅ **Feedback inmediato**: Notificaciones toast para todas las acciones
- ✅ **Búsqueda y filtrado**: Tablas avanzadas con TanStack Table
- ✅ **Estados visuales**: Badges para estados y tipos de sistemas
- ✅ **Modales intuitivos**: Formularios organizados y validados

### **Arquitectura**
- ✅ **Separación de concerns**: Frontend/Backend claramente divididos
- ✅ **Type safety**: TypeScript en frontend, tipado estricto
- ✅ **ORM robusto**: Prisma con migraciones versionadas
- ✅ **API RESTful**: Endpoints bien estructurados y documentados

---

## 🚀 Mejoras Sugeridas

### **Seguridad (Alta Prioridad)**
1. **Implementar autenticación JWT**
   - Login para administradores TI
   - Middleware de autenticación en rutas protegidas
   - Refresh tokens para sesiones prolongadas

2. **Encriptación de contraseñas**
   - Usar bcrypt para hashear contraseñas almacenadas
   - Implementar rotación de contraseñas

3. **Validación de permisos**
   - Sistema de roles (Admin, Operador, Solo Lectura)
   - Control de acceso basado en roles (RBAC)

4. **Rate limiting**
   - Proteger endpoints contra abuso
   - Usar `express-rate-limit`

5. **HTTPS en producción**
   - Certificados SSL/TLS
   - Redirigir HTTP a HTTPS

### **Funcionalidades (Media Prioridad)**
6. **Integración con sistemas externos**
   - Webhooks o APIs para provisionar automáticamente en AD, Google Workspace, etc.
   - Queue system (Bull/BullMQ) para tareas asíncronas de provisión

7. **Dashboard con métricas**
   - Gráficos de usuarios activos vs pendientes
   - Estadísticas por empresa/área
   - Reportes de provisiones pendientes

8. **Exportación de datos**
   - Exportar credenciales a CSV/Excel
   - Generar reportes PDF
   - Envío automático de credenciales por email (encriptado)

9. **Historial y logs mejorados**
   - Vista de logs filtrable y buscable
   - Diferenciación visual de tipos de acciones
   - Exportación de auditoría

10. **Gestión de credenciales mejorada**
    - Actualización masiva de estados (PENDIENTE → PROVISIONADO)
    - Reset de contraseñas
    - Expiración de contraseñas temporales

11. **Notificaciones**
    - Sistema de notificaciones in-app
    - Alertas de credenciales pendientes por mucho tiempo
    - Recordatorios automáticos

### **Mejoras Técnicas (Baja Prioridad)**
12. **Testing**
    - Tests unitarios (Jest/Vitest)
    - Tests de integración para endpoints
    - Tests E2E (Playwright/Cypress)

13. **Documentación**
    - Swagger/OpenAPI para documentación automática de API
    - Storybook para componentes UI
    - Guías de contribución

14. **Performance**
    - Paginación en backend (actualmente se cargan todos los registros)
    - Caché con Redis para consultas frecuentes
    - Optimización de queries Prisma (select específicos)

15. **Deployment**
    - Dockerización (Dockerfile + docker-compose)
    - CI/CD pipeline (GitHub Actions/GitLab CI)
    - Configuración para producción (Nginx, PM2, etc.)

16. **Monitoreo y Logging**
    - Winston/Pino para logging estructurado
    - Integración con servicios de monitoreo (Sentry, DataDog)
    - Health checks para la API

17. **Mejoras de UI/UX**
    - Dark mode
    - Internacionalización (i18n)
    - Accesos directos (keyboard shortcuts)
    - Drag and drop para asignaciones

---

## 📝 Estado Actual del Proyecto

**Versión**: 1.0.0 (Desarrollo inicial)

**Módulos Completados:**
- ✅ Gestión de Usuarios (CRUD básico)
- ✅ Gestión de Empresas
- ✅ Gestión de Correos Comunes
- ✅ Generación automática de credenciales
- ✅ Auditoría básica

**Módulos Pendientes:**
- ⏳ Autenticación y autorización
- ⏳ Integración con sistemas externos
- ⏳ Dashboard con métricas
- ⏳ Sistema de notificaciones
- ⏳ Tests automatizados

---

## 👤 Autor

**Alejandro** - Desarrollador del Sistema SIGETI

---

*Desarrollado para optimizar y centralizar la gestión de usuarios en equipos de TI.*