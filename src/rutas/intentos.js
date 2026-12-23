// Un intento es un cuestionario terminado. Cada usuario ve solo los suyos.
const express = require('express');
const db = require('../db');
const { verificarToken } = require('../middleware/auth');
const { validarFiltro } = require('../validaciones');

const router = express.Router();
router.use(verificarToken);

// POST /api/intentos
// Cuerpo: { categoria, dificultad, respuestas: [{ pregunta_id, respuesta }] }
router.post('/', (req, res) => {
    const { categoria, dificultad, respuestas } = req.body || {};
    const error = validarFiltro({ categoria, dificultad });
    if (error) return res.status(400).json({ error });
    if (!Array.isArray(respuestas) || respuestas.length === 0) {
        return res.status(400).json({ error: 'Faltan las respuestas' });
    }

    const preguntas = db
        .prepare('SELECT * FROM preguntas WHERE categoria = ? AND dificultad = ? ORDER BY id')
        .all(categoria, dificultad);
    if (preguntas.length === 0) {
        return res.status(404).json({ error: 'No hay preguntas para esa selección' });
    }

    // El puntaje lo calcula el servidor; el navegador solo envía lo que se respondió
    const detalle = preguntas.map((p) => {
        const enviada = respuestas.find((r) => r?.pregunta_id === p.id);
        const respuesta = typeof enviada?.respuesta === 'string' ? enviada.respuesta : 'Sin respuesta';
        return {
            pregunta: p.enunciado,
            respuesta,
            correcta: p.correcta,
            esCorrecta: respuesta === p.correcta
        };
    });
    const puntuacion = detalle.filter((d) => d.esCorrecta).length;

    // El detalle se guarda como copia en JSON: si luego se edita una pregunta,
    // la revisión del intento conserva lo que el estudiante vio.
    const { lastInsertRowid } = db.prepare(`
        INSERT INTO intentos (usuario_id, categoria, dificultad, puntuacion, total, detalle)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.usuario.id, categoria, dificultad, puntuacion, detalle.length, JSON.stringify(detalle));

    res.status(201).json({ id: lastInsertRowid, puntuacion, total: detalle.length });
});

// GET /api/intentos
router.get('/', (req, res) => {
    res.json(db.prepare(`
        SELECT id, categoria, dificultad, puntuacion, total, creado_en
        FROM intentos WHERE usuario_id = ? ORDER BY id DESC
    `).all(req.usuario.id));
});

// GET /api/intentos/:id
router.get('/:id', (req, res) => {
    const intento = db
        .prepare('SELECT * FROM intentos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.usuario.id);
    if (!intento) return res.status(404).json({ error: 'Intento no encontrado' });
    res.json({ ...intento, detalle: JSON.parse(intento.detalle) });
});

module.exports = router;
