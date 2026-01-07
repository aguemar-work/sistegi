require('dotenv').config();
const express = require('express');
const cors = require('cors');
const usuarioRoutes = require('./routes/usuarioRoutes');
const empresaRoutes = require('./routes/empresaRoutes');
const correoRoutes = require('./routes/correoRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Permite peticiones desde el frontend (localhost:5173, etc.)
app.use(express.json()); // Permite leer JSON en el body de las peticiones

// Rutas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/empresas', empresaRoutes);
app.use('/api/correos', correoRoutes);

// Ruta base de prueba
app.get('/', (req, res) => {
    res.send('API del Sistema SIGETI funcionando 🚀');
});

// Manejo de errores global (opcional pero recomendado)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Algo salió mal en el servidor!');
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
