// Configura Express: middleware general, archivos públicos y rutas de la API.
// No llama a listen() para que las pruebas puedan usar la app sin abrir un puerto.
const path = require('path');
const express = require('express');
const compression = require('compression');

const app = express();

app.use(compression());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/auth', require('./rutas/auth'));
app.use('/api/preguntas', require('./rutas/preguntas'));
app.use('/api/intentos', require('./rutas/intentos'));

// Rutas de API que no existen: 404 en JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador de errores: Express lo reconoce porque recibe 4 parámetros
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
