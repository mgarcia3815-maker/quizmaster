// Funciones puras: reciben datos y devuelven un mensaje de error, o null si todo está bien.
const CATEGORIAS = ['html', 'css', 'javascript'];
const DIFICULTADES = ['facil', 'medio', 'dificil'];
const TEXTOS_PREGUNTA = ['enunciado', 'correcta', 'incorrecta_1', 'incorrecta_2', 'explicacion'];

function esTexto(valor) {
    return typeof valor === 'string' && valor.trim() !== '';
}

function validarRegistro({ nombre, correo, password }) {
    if (!esTexto(nombre)) return 'El nombre es obligatorio';
    if (!esTexto(correo) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
        return 'El correo no es válido';
    }
    if (typeof password !== 'string' || password.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres';
    }
    // bcrypt ignora lo que pasa de 72 bytes
    if (Buffer.byteLength(password) > 72) return 'La contraseña es demasiado larga';
    return null;
}

function validarFiltro({ categoria, dificultad }) {
    if (!CATEGORIAS.includes(categoria)) return 'La categoría debe ser html, css o javascript';
    if (!DIFICULTADES.includes(dificultad)) return 'La dificultad debe ser facil, medio o dificil';
    return null;
}

function validarPregunta(datos) {
    const errorFiltro = validarFiltro(datos);
    if (errorFiltro) return errorFiltro;

    for (const campo of TEXTOS_PREGUNTA) {
        if (!esTexto(datos[campo])) return `El campo ${campo} es obligatorio`;
    }

    const opciones = [datos.correcta, datos.incorrecta_1, datos.incorrecta_2].map((o) => o.trim());
    if (new Set(opciones).size < 3) return 'Las tres opciones deben ser distintas';
    return null;
}

module.exports = { validarRegistro, validarFiltro, validarPregunta };
