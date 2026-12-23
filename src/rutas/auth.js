const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { validarRegistro } = require('../validaciones');

const router = express.Router();

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
    const datos = req.body || {};
    const error = validarRegistro(datos);
    if (error) return res.status(400).json({ error });

    const nombre = datos.nombre.trim();
    const correo = datos.correo.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(datos.password, 10);

    try {
        // El rol nunca se lee del cuerpo: si no, cualquiera podría registrarse como admin
        const { lastInsertRowid } = db
            .prepare("INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, 'estudiante')")
            .run(nombre, correo, passwordHash);
        res.status(201).json({ id: lastInsertRowid, nombre, correo, rol: 'estudiante' });
    } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({ error: 'Ya existe una cuenta con ese correo' });
        }
        throw err;
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { correo, password } = req.body || {};
    if (typeof correo !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'El correo y la contraseña son obligatorios' });
    }

    const usuario = db
        .prepare('SELECT * FROM usuarios WHERE correo = ?')
        .get(correo.trim().toLowerCase());

    // Mismo mensaje en ambos casos para no revelar qué correos están registrados
    if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
        return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const token = jwt.sign(
        { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );
    res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } });
});

module.exports = router;
