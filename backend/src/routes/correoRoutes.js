const express = require('express');
const router = express.Router();
const correoController = require('../controllers/correoController');

router.post('/comun', correoController.crearCorreoComun);
router.get('/comun', correoController.listarCorreosComunes);
router.put('/:id', correoController.updateCorreoComun);
router.get('/:id/accesos', correoController.listarAccesos);
router.post('/:id/accesos', correoController.asignarAccesos);

module.exports = router;