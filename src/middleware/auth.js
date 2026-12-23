const jwt = require('jsonwebtoken');
const db = require('../db');

// Autenticación: ¿quién es? Responde 401 si no hay un token válido.
function verificarToken(req, res, next) {
    const [tipo, token] = (req.headers.authorization || '').split(' ');
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Debes iniciar sesión' });
    }

    let datos;
    try {
        datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return res.status(401).json({ error: 'La sesión no es válida o ha expirado' });
    }

    // La cuenta pudo borrarse después de emitir el token (en Render gratis la base se reinicia)
    const usuario = db
        .prepare('SELECT id, nombre, correo, rol FROM usuarios WHERE id = ? AND correo = ?')
        .get(datos.id, datos.correo);
    if (!usuario) {
        return res.status(401).json({ error: 'La cuenta ya no existe' });
    }

    req.usuario = usuario;
    next();
}

// Autorización: ¿puede hacerlo? Responde 403 si su rol no está en la lista.
function permitirRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.usuario.rol)) {
            return res.status(403).json({ error: 'Tu rol no permite esta acción' });
        }
        next();
    };
}

module.exports = { verificarToken, permitirRoles };
