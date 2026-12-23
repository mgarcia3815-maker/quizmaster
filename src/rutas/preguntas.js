const express = require('express');
const db = require('../db');
const { verificarToken, permitirRoles } = require('../middleware/auth');
const { validarFiltro, validarPregunta } = require('../validaciones');

const router = express.Router();

// Todas las rutas de este archivo necesitan sesión
router.use(verificarToken);

// El estudiante no recibe cuál es la correcta; las opciones van en orden alfabético
// para que la posición no la delate (el navegador luego las mezcla).
function segunRol(pregunta, rol) {
    const { id, categoria, dificultad, enunciado } = pregunta;
    const opciones = [pregunta.correcta, pregunta.incorrecta_1, pregunta.incorrecta_2].sort();
    if (rol === 'admin') return { ...pregunta, opciones };
    return { id, categoria, dificultad, enunciado, opciones };
}

function buscarPregunta(id) {
    return db.prepare('SELECT * FROM preguntas WHERE id = ?').get(id);
}

// Valores en el mismo orden que los ? de INSERT y UPDATE
function valores(d) {
    return [d.categoria, d.dificultad, d.enunciado.trim(), d.correcta.trim(),
        d.incorrecta_1.trim(), d.incorrecta_2.trim(), d.explicacion.trim()];
}

function responderDuplicado(err, res) {
    if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw err;
    res.status(409).json({ error: 'Ya existe una pregunta con ese enunciado' });
}

// GET /api/preguntas  o  /api/preguntas?categoria=css&dificultad=facil
router.get('/', (req, res) => {
    const { categoria, dificultad } = req.query;
    let filas;

    if (categoria === undefined && dificultad === undefined) {
        filas = db.prepare('SELECT * FROM preguntas ORDER BY id').all();
    } else {
        const error = validarFiltro(req.query);
        if (error) return res.status(400).json({ error });
        filas = db
            .prepare('SELECT * FROM preguntas WHERE categoria = ? AND dificultad = ? ORDER BY id')
            .all(categoria, dificultad);
    }

    res.json(filas.map((p) => segunRol(p, req.usuario.rol)));
});

// GET /api/preguntas/:id
router.get('/:id', (req, res) => {
    const pregunta = buscarPregunta(req.params.id);
    if (!pregunta) return res.status(404).json({ error: 'Pregunta no encontrada' });
    res.json(segunRol(pregunta, req.usuario.rol));
});

// POST /api/preguntas/:id/comprobaciones  (dice si una respuesta es correcta)
router.post('/:id/comprobaciones', (req, res) => {
    const { respuesta } = req.body || {};
    if (typeof respuesta !== 'string') {
        return res.status(400).json({ error: 'La respuesta es obligatoria' });
    }

    const pregunta = buscarPregunta(req.params.id);
    if (!pregunta) return res.status(404).json({ error: 'Pregunta no encontrada' });

    res.json({
        esCorrecta: respuesta === pregunta.correcta,
        correcta: pregunta.correcta,
        explicacion: pregunta.explicacion
    });
});

// POST /api/preguntas  (solo admin)
router.post('/', permitirRoles('admin'), (req, res) => {
    const datos = req.body || {};
    const error = validarPregunta(datos);
    if (error) return res.status(400).json({ error });

    try {
        const { lastInsertRowid } = db.prepare(`
            INSERT INTO preguntas
                (categoria, dificultad, enunciado, correcta, incorrecta_1, incorrecta_2, explicacion)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(...valores(datos));
        res.status(201).json(buscarPregunta(lastInsertRowid));
    } catch (err) {
        responderDuplicado(err, res);
    }
});

// PUT /api/preguntas/:id  (solo admin)
router.put('/:id', permitirRoles('admin'), (req, res) => {
    const datos = req.body || {};
    const error = validarPregunta(datos);
    if (error) return res.status(400).json({ error });

    try {
        const { changes } = db.prepare(`
            UPDATE preguntas
            SET categoria = ?, dificultad = ?, enunciado = ?, correcta = ?,
                incorrecta_1 = ?, incorrecta_2 = ?, explicacion = ?
            WHERE id = ?
        `).run(...valores(datos), req.params.id);

        // changes = 0 significa que ningún registro tenía ese id
        if (changes === 0) return res.status(404).json({ error: 'Pregunta no encontrada' });
        res.json(buscarPregunta(req.params.id));
    } catch (err) {
        responderDuplicado(err, res);
    }
});

// DELETE /api/preguntas/:id  (solo admin)
router.delete('/:id', permitirRoles('admin'), (req, res) => {
    const { changes } = db.prepare('DELETE FROM preguntas WHERE id = ?').run(req.params.id);
    if (changes === 0) return res.status(404).json({ error: 'Pregunta no encontrada' });
    res.json({ mensaje: 'Pregunta eliminada' });
});

module.exports = router;
