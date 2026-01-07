const express = require('express');
const router = express.Router();
const empresaController = require('../controllers/empresaController');

router.get('/', empresaController.listarEmpresas);
router.post('/', empresaController.crearEmpresa);
router.put('/:id', empresaController.updateEmpresa);
router.delete('/:id', empresaController.deleteEmpresa);
router.get('/:id/sugerencia-email', empresaController.sugerenciaEmail);
router.get('/:id/correos-comunes', empresaController.listarCorreosComunes);
router.get('/:id/validar-dominio', empresaController.validarDominio);

module.exports = router;
