// Conexión a SQLite, creación de las tablas y datos iniciales.
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const preguntasIniciales = require('./preguntas-iniciales');

const db = new Database(process.env.DB_RUTA || 'quizmaster.db');

// SQLite no revisa las claves foráneas si no se activa
db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre        TEXT NOT NULL,
        correo        TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        rol           TEXT NOT NULL DEFAULT 'estudiante'
                      CHECK (rol IN ('estudiante', 'admin'))
    );

    CREATE TABLE IF NOT EXISTS preguntas (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        categoria    TEXT NOT NULL CHECK (categoria IN ('html', 'css', 'javascript')),
        dificultad   TEXT NOT NULL CHECK (dificultad IN ('facil', 'medio', 'dificil')),
        enunciado    TEXT NOT NULL UNIQUE,
        correcta     TEXT NOT NULL,
        incorrecta_1 TEXT NOT NULL,
        incorrecta_2 TEXT NOT NULL,
        explicacion  TEXT NOT NULL,
        CHECK (correcta <> incorrecta_1 AND correcta <> incorrecta_2
               AND incorrecta_1 <> incorrecta_2)
    );

    CREATE TABLE IF NOT EXISTS intentos (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        categoria  TEXT NOT NULL,
        dificultad TEXT NOT NULL,
        puntuacion INTEGER NOT NULL CHECK (puntuacion >= 0),
        total      INTEGER NOT NULL CHECK (total > 0),
        detalle    TEXT NOT NULL,
        creado_en  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CHECK (puntuacion <= total)
    );

    -- Optimización: el cuestionario siempre filtra por estas dos columnas
    CREATE INDEX IF NOT EXISTS idx_preguntas_categoria_dificultad
        ON preguntas (categoria, dificultad);
`);

function cargarPreguntas() {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM preguntas').get();
    if (total > 0) return;

    const insertar = db.prepare(`
        INSERT INTO preguntas
            (categoria, dificultad, enunciado, correcta, incorrecta_1, incorrecta_2, explicacion)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of preguntasIniciales) {
        insertar.run(p.categoria, p.dificultad, p.enunciado, p.correcta,
            p.incorrecta_1, p.incorrecta_2, p.explicacion);
    }
}

// Crea una cuenta con los datos de las variables de entorno, si están definidas y no existe
function crearCuentaInicial(nombre, correo, password, rol) {
    if (!correo || !password) return;

    const correoNormalizado = correo.trim().toLowerCase();
    const existe = db.prepare('SELECT id FROM usuarios WHERE correo = ?').get(correoNormalizado);
    if (existe) return;

    db.prepare('INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, ?)')
        .run(nombre, correoNormalizado, bcrypt.hashSync(password, 10), rol);
}

cargarPreguntas();
crearCuentaInicial('Administrador', process.env.ADMIN_CORREO, process.env.ADMIN_PASSWORD, 'admin');
crearCuentaInicial('Estudiante de prueba', process.env.DEMO_CORREO, process.env.DEMO_PASSWORD, 'estudiante');

module.exports = db;
