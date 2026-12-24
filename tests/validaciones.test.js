// Pruebas unitarias: una función aislada, sin servidor ni base de datos.
const { validarRegistro, validarPregunta } = require('../src/validaciones');

const preguntaValida = {
    categoria: 'css',
    dificultad: 'facil',
    enunciado: '¿Qué propiedad cambia el color de fondo?',
    correcta: 'background-color',
    incorrecta_1: 'color',
    incorrecta_2: 'border',
    explicacion: 'background-color define el color de fondo.'
};

test('validarPregunta acepta una pregunta completa', () => {
    expect(validarPregunta(preguntaValida)).toBeNull();
});

test('validarPregunta rechaza opciones repetidas', () => {
    const repetida = { ...preguntaValida, incorrecta_1: 'background-color' };
    expect(validarPregunta(repetida)).toBe('Las tres opciones deben ser distintas');
});

test('validarRegistro rechaza una contraseña corta', () => {
    const error = validarRegistro({ nombre: 'Ana', correo: 'ana@correo.com', password: '123' });
    expect(error).toBe('La contraseña debe tener al menos 8 caracteres');
});
