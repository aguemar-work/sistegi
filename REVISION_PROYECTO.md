# 🔍 Revisión Técnica del Proyecto SIGETI

**Fecha**: 2025-01-07  
**Revisado por**: Asistente de Desarrollo  
**Estado**: Revisión Completa

---

## 📋 Resumen Ejecutivo

El proyecto SIGETI muestra una **arquitectura sólida** y un código bien estructurado en general. Sin embargo, se identificaron varios **problemas críticos** que requieren atención inmediata, especialmente relacionados con:

1. **Bug crítico** en el controlador de credenciales
2. **Falta de manejo adecuado de errores de Prisma**
3. **URLs hardcodeadas** en el frontend
4. **Falta de validaciones** en algunos endpoints
5. **Inconsistencias** entre schema y código

---

## 🐛 BUGS CRÍTICOS

### 1. **BUG CRÍTICO: Referencia a modelo inexistente en `updateCredencial`**

**Ubicación**: `backend/src/controllers/empleadoController.js:99`

**Problema**:
```javascript
if (type === 'ad') {
    const updated = await prisma.activeDirectory.update({  // ❌ ESTE MODELO NO EXISTE
        where: { id: Number(id) },
        data: { password, cuenta: usuario }
    });
```

**Análisis**:
- El schema Prisma **no tiene** un modelo `ActiveDirectory`
- El modelo correcto es `Credencial` con `tipo: 'ACTIVE_DIRECTORY'`
- Este código **fallará en runtime** y causará errores 500

**Solución**:
```javascript
if (type === 'ad') {
    const updated = await prisma.credencial.update({
        where: { id: Number(id) },
        data: { 
            password,
            cuenta: usuario,
            tipo: 'ACTIVE_DIRECTORY'  // Asegurar tipo
        }
    });
    return res.json(updated);
}
```

**Impacto**: 🔴 **CRÍTICO** - Funcionalidad rota

---

### 2. **URL hardcodeada en frontend**

**Ubicación**: `frontend/src/components/users/UserFormModal.tsx:144`

**Problema**:
```typescript
await fetch(`http://localhost:5000/api/usuarios/${id}/entregado`, { method: 'POST' });
```

**Análisis**:
- No usa el `apiClient` configurado
- URL hardcodeada que no funcionará en producción
- No maneja errores
- No usa el servicio `userService`

**Solución**:
1. Agregar método en `userService.ts`:
```typescript
marcarEntregado: async (id: number): Promise<void> => {
    await apiClient.post(`/usuarios/${id}/entregado`);
}
```

2. Usar en el componente:
```typescript
await userService.marcarEntregado(id);
```

**Impacto**: 🟡 **MEDIO** - Problema en producción

---

## ⚠️ PROBLEMAS DE SEGURIDAD

### 3. **Manejo inadecuado de errores de Prisma**

**Ubicación**: Todos los controladores

**Problema**:
```javascript
catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar empleado' });
}
```

**Análisis**:
- No diferencia entre tipos de errores (validación, duplicados, etc.)
- Expone información sensible en algunos casos
- Los errores de Prisma (P2002 para duplicados) no se manejan específicamente
- Usuario no recibe mensajes descriptivos

**Ejemplo de error no manejado**:
```javascript
// Si DNI ya existe (P2002)
// Actualmente retorna error genérico
// Debería retornar: "El DNI ya está registrado"
```

**Solución**:
Crear middleware de manejo de errores:

```javascript
// backend/src/middleware/errorHandler.js
const handlePrismaError = (error, req, res, next) => {
    if (error.code === 'P2002') {
        const field = error.meta?.target?.[0] || 'campo';
        return res.status(409).json({ 
            error: `El ${field} ya está registrado en el sistema` 
        });
    }
    
    if (error.code === 'P2025') {
        return res.status(404).json({ 
            error: 'Registro no encontrado' 
        });
    }
    
    // Otros errores de Prisma
    if (error.code?.startsWith('P')) {
        return res.status(400).json({ 
            error: 'Error en la solicitud: ' + error.message 
        });
    }
    
    // Error genérico
    console.error('Error no manejado:', error);
    res.status(500).json({ 
        error: 'Error interno del servidor' 
    });
};

module.exports = handlePrismaError;
```

**Impacto**: 🟡 **MEDIO** - Experiencia de usuario y seguridad

---

### 4. **Falta de validación de entrada en algunos endpoints**

**Ubicación**: Varios controladores

**Ejemplos**:

#### `updateEmpresa` - No valida campos requeridos:
```javascript
exports.updateEmpresa = async (req, res) => {
    const { ruc, razonSocial, dominio, logo } = req.body;
    const empresa = await prisma.empresa.update({
        where: { id: Number(id) },
        data: { ruc, razonSocial, dominio, logo }  // ❌ Puede enviar undefined/null
    });
```

#### `activarEmpleado` - No valida arrays:
```javascript
const { sistemas, correosCorporativos = [], correosGmail = [] } = req.body;
// ❌ No valida que sistemas sea array
// ❌ No valida que correosCorporativos sea array si existe
```

**Solución**:
Usar una librería de validación como `zod` o `joi`:

```javascript
const { z } = require('zod');

const activarEmpleadoSchema = z.object({
    sistemas: z.array(z.enum(['ACTIVE_DIRECTORY', 'CORREO_CORPORATIVO', ...])),
    correosCorporativos: z.array(z.string().email()).optional(),
    correosGmail: z.array(z.string().email()).optional()
});

exports.activarEmpleado = async (req, res) => {
    try {
        const validated = activarEmpleadoSchema.parse(req.body);
        // ... resto del código
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ 
                error: 'Datos inválidos', 
                details: error.errors 
            });
        }
        throw error;
    }
}
```

**Impacto**: 🟡 **MEDIO** - Validación y robustez

---

### 5. **Contraseñas almacenadas en texto plano**

**Ubicación**: Toda la aplicación

**Problema**:
```javascript
password: passwordAD,  // ❌ Almacenado sin encriptar
```

**Análisis**:
- Las contraseñas se almacenan directamente sin hash
- Aunque bcrypt está instalado, no se está usando
- Riesgo de seguridad crítico si la BD es comprometida

**Solución**:
```javascript
const bcrypt = require('bcrypt');

// Al generar contraseña
const passwordPlain = generatePassword();
const passwordHash = await bcrypt.hash(passwordPlain, 10);

// Almacenar hash
await prisma.credencial.create({
    data: {
        password: passwordHash,
        // ...
    }
});

// Para verificación (si se necesita)
const isValid = await bcrypt.compare(passwordPlain, storedHash);
```

**Impacto**: 🔴 **CRÍTICO** - Seguridad

---

## 🔧 PROBLEMAS DE CÓDIGO

### 6. **Instancia de Prisma no singleton**

**Ubicación**: Todos los controladores

**Problema**:
```javascript
const prisma = new PrismaClient();
```

**Análisis**:
- Cada controlador crea su propia instancia
- En desarrollo puede causar advertencias de "too many instances"
- Mejor práctica es usar un singleton

**Solución**:
Crear `backend/src/lib/prisma.js`:
```javascript
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

module.exports = prisma;
```

Y en los controladores:
```javascript
const prisma = require('../lib/prisma');
```

**Impacto**: 🟢 **BAJO** - Mejora de práctica

---

### 7. **Falta de manejo de conexión de Prisma al cerrar**

**Ubicación**: `backend/src/server.js`

**Problema**:
No hay manejo de graceful shutdown

**Solución**:
```javascript
const prisma = require('./lib/prisma');

process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await prisma.$disconnect();
    process.exit(0);
});
```

**Impacto**: 🟢 **BAJO** - Buena práctica

---

### 8. **Inconsistencias en nombres de rutas**

**Ubicación**: Backend y Frontend

**Problemas**:
- Backend: `/api/usuarios/:id/activar` pero frontend llama `/usuarios/:id/activar`
- Backend: `/api/correos/comun` pero en empresaRoutes está `/empresas/:id/correos-comunes`

**Verificación necesaria**:
- Revisar que todas las rutas coincidan entre frontend y backend
- Usar constantes para rutas compartidas

**Impacto**: 🟡 **MEDIO** - Posibles bugs

---

### 9. **Falta validación de existencia antes de actualizar**

**Ubicación**: `updateEmpleado`, `updateEmpresa`, etc.

**Problema**:
```javascript
const empleado = await prisma.empleado.update({
    where: { id: Number(id) },
    data: { ... }
});
// Si no existe, lanza error P2025 que no se maneja bien
```

**Solución**:
```javascript
// Verificar existencia primero
const existe = await prisma.empleado.findUnique({ where: { id: Number(id) } });
if (!existe) {
    return res.status(404).json({ error: 'Empleado no encontrado' });
}
```

O mejor, manejar el error P2025 específicamente.

**Impacto**: 🟡 **MEDIO** - UX

---

### 10. **Console.error sin contexto**

**Ubicación**: Todos los catch blocks

**Problema**:
```javascript
catch (error) {
    console.error(error);  // ❌ Sin contexto
    res.status(500).json({ error: 'Error genérico' });
}
```

**Solución**:
```javascript
catch (error) {
    console.error('[createEmpleado] Error:', {
        message: error.message,
        stack: error.stack,
        body: req.body
    });
    res.status(500).json({ error: 'Error al registrar empleado' });
}
```

O usar un logger como Winston o Pino.

**Impacto**: 🟢 **BAJO** - Debugging

---

## 📝 INCONSISTENCIAS Y MEJORAS

### 11. **Campos en schema que no se usan**

**Ubicación**: `backend/prisma/schema.prisma`

**Campos**:
- `Empleado.sede` - Existe en schema pero no se valida/usa en todos los lugares
- `Empleado.fechaIngreso` - Similar
- `Empleado.estadoEntrega` - Se usa en `marcarEntregado` pero no en creación
- `Correo.descripcion` - Existe pero no se usa en formularios

**Recomendación**:
- Decidir si estos campos son necesarios
- Si sí, agregarlos a formularios y validaciones
- Si no, considerar eliminarlos

---

### 12. **Falta ruta para listar correos comunes por empresa**

**Ubicación**: `backend/src/routes/empresaRoutes.js:10`

**Problema**:
```javascript
router.get('/:id/correos-comunes', empresaController.listarCorreosComunes);
```

Pero `listarCorreosComunes` no existe en `empresaController.js`.

**Verificación necesaria**:
- Esta ruta probablemente falla
- O existe y no la encontré en la búsqueda

---

### 13. **Falta de paginación**

**Ubicación**: `getEmpleados`, `listarEmpresas`

**Problema**:
```javascript
const empleados = await prisma.empleado.findMany({
    // Sin paginación - cargará TODOS los registros
});
```

**Solución**:
```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 50;
const skip = (page - 1) * limit;

const [empleados, total] = await Promise.all([
    prisma.empleado.findMany({
        skip,
        take: limit,
        // ...
    }),
    prisma.empleado.count({ where: { activo: true } })
]);

res.json({
    data: empleados,
    pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
    }
});
```

**Impacto**: 🟡 **MEDIO** - Performance

---

## ✅ PUNTOS POSITIVOS

1. ✅ **Arquitectura clara**: Separación frontend/backend bien definida
2. ✅ **TypeScript en frontend**: Tipado fuerte reduce errores
3. ✅ **Validación en frontend**: Zod + React Hook Form
4. ✅ **UI moderna**: Tailwind + Headless UI
5. ✅ **Soft delete**: Buen manejo de bajas
6. ✅ **Auditoría**: Sistema de logs implementado
7. ✅ **Generación inteligente**: Sistema de usuarios con detección de colisiones

---

## 🎯 PRIORIDADES DE CORRECCIÓN

### **URGENTE (Esta semana)**
1. 🔴 Bug crítico: `prisma.activeDirectory` → `prisma.credencial`
2. 🔴 Contraseñas en texto plano → Implementar bcrypt
3. 🟡 URL hardcodeada → Usar apiClient

### **IMPORTANTE (Este mes)**
4. 🟡 Manejo de errores Prisma → Middleware de errores
5. 🟡 Validación de entrada → Zod en backend
6. 🟡 Paginación → Implementar en listados

### **MEJORAS (Próximos meses)**
7. 🟢 Singleton Prisma
8. 🟢 Logger estructurado
9. 🟢 Graceful shutdown

---

## 📊 MÉTRICAS DE CALIDAD

| Aspecto | Estado | Nota |
|---------|--------|------|
| Arquitectura | ✅ Buena | 8/10 |
| Seguridad | ⚠️ Requiere atención | 4/10 |
| Manejo de errores | ⚠️ Básico | 5/10 |
| Validaciones | ⚠️ Parcial | 6/10 |
| Código limpio | ✅ Bueno | 7/10 |
| Documentación | ✅ Excelente (README) | 9/10 |
| Testing | ❌ No existe | 0/10 |

**Promedio**: 5.7/10

---

## 🔗 RECURSOS RECOMENDADOS

1. **Prisma Error Codes**: https://www.prisma.io/docs/reference/api-reference/error-reference
2. **Express Error Handling**: https://expressjs.com/en/guide/error-handling.html
3. **Zod Validation**: https://zod.dev/
4. **Winston Logger**: https://github.com/winstonjs/winston
5. **Bcrypt Best Practices**: https://github.com/kelektiv/node.bcrypt.js

---

**Nota**: Esta revisión se basó en análisis estático del código. Se recomienda:
- Ejecutar tests (cuando existan)
- Revisar logs de producción
- Hacer code review en equipo
- Implementar CI/CD con linting y tests

---

*Última actualización: 2025-01-07*
