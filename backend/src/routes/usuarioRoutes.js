const express = require('express');
const router = express.Router();
const empleadoController = require('../controllers/empleadoController');

// Rutas
router.get('/verificar-dni', empleadoController.verificarDNI); // Interceptor: Verificar DNI antes de crear
router.post('/full', empleadoController.createAndActivateEmpleado); // Crear ATÓMICO
router.post('/', empleadoController.createEmpleado);         // Crear PENDIENTE
router.post('/:id/reactivar', empleadoController.reactivarEmpleado); // Reactivar empleado inactivo
router.put('/:id', empleadoController.updateEmpleado);           // Actualizar Maestros
router.put('/credenciales/:id', empleadoController.updateCredencial); // Actualizar Credencial (Query: type)
router.post('/:id/vincular-correo', empleadoController.vincularCorreoComun); // Vincular correo común
router.post('/:id/activar', empleadoController.activarEmpleado); // Generar Credenciales
router.post('/:id/entregado', empleadoController.marcarEntregado); // Marcar como entregado
router.get('/', empleadoController.getEmpleados);            // Listar
router.patch('/:id/baja', empleadoController.bajaEmpleado);    // Soft Delete (Baja Lógica)

module.exports = router;
