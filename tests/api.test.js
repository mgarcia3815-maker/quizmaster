// Pruebas de integración: petición HTTP real a la app con una base SQLite en memoria.
// Las variables se definen antes del require porque db.js las lee al cargarse.
process.env.DB_RUTA = ':memory:';
process.env.JWT_SECRET = 'secreto-solo-para-pruebas';
process.env.ADMIN_CORREO = 'admin@prueba.com';
process.env.ADMIN_PASSWORD = 'admin-prueba';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const nueva = {
    categoria: 'css',
    dificultad: 'facil',
    enunciado: '¿Qué propiedad cambia el color de fondo?',
    correcta: 'background-color',
    incorrecta_1: 'color',
    incorrecta_2: 'border',
    explicacion: 'background-color define el color de fondo.'
};
const estudiante = { nombre: 'Ana', correo: 'ana@prueba.com', password: 'clave-segura' };

let tokenAdmin;
let tokenEstudiante;

async function iniciarSesion(correo, password) {
    const res = await request(app).post('/api/auth/login').send({ correo, password });
    return res.body.token;
}

function conToken(metodo, ruta, token) {
    return request(app)[metodo](ruta).set('Authorization', `Bearer ${token}`);
}

beforeAll(async () => {
    await request(app).post('/api/auth/registro').send(estudiante);
    tokenEstudiante = await iniciarSesion(estudiante.correo, estudiante.password);
    tokenAdmin = await iniciarSesion('admin@prueba.com', 'admin-prueba');
});

describe('Registro e inicio de sesión', () => {
    test('201: el registro no devuelve la contraseña e ignora el rol enviado', async () => {
        const res = await request(app).post('/api/auth/registro')
            .send({ nombre: 'Luis', correo: 'luis@prueba.com', password: 'clave-segura', rol: 'admin' });
        expect(res.status).toBe(201);
        expect(res.body.rol).toBe('estudiante');
        expect(JSON.stringify(res.body)).not.toMatch(/password|clave-segura/);
    });

    test('409: no permite repetir el correo', async () => {
        const res = await request(app).post('/api/auth/registro').send(estudiante);
        expect(res.status).toBe(409);
    });

    test('401: contraseña incorrecta', async () => {
        const res = await request(app).post('/api/auth/login')
            .send({ correo: estudiante.correo, password: 'otra-clave' });
        expect(res.status).toBe(401);
    });

    test('el token expira y no contiene la contraseña', () => {
        const datos = jwt.decode(tokenEstudiante);
        expect(datos.exp - datos.iat).toBe(2 * 60 * 60);
        expect(Object.keys(datos).sort()).toEqual(['correo', 'exp', 'iat', 'id', 'rol']);
    });
});

describe('Control de acceso al crear preguntas', () => {
    test('401: sin token', async () => {
        const res = await request(app).post('/api/preguntas').send(nueva);
        expect(res.status).toBe(401);
    });

    test('401: con un token expirado', async () => {
        const { id, correo, rol } = jwt.decode(tokenAdmin);
        const expirado = jwt.sign({ id, correo, rol }, process.env.JWT_SECRET, { expiresIn: -10 });
        const res = await conToken('post', '/api/preguntas', expirado).send(nueva);
        expect(res.status).toBe(401);
    });

    test('403: con rol estudiante', async () => {
        // Arrange: el token de estudiante se obtuvo en beforeAll

        // Act
        const res = await conToken('post', '/api/preguntas', tokenEstudiante).send(nueva);

        // Assert
        expect(res.status).toBe(403);
        expect(res.body.error).toBe('Tu rol no permite esta acción');
    });
});

describe('CRUD de preguntas como admin', () => {
    let id;

    test('201: crea una pregunta', async () => {
        const res = await conToken('post', '/api/preguntas', tokenAdmin).send(nueva);
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject(nueva);
        id = res.body.id;
    });

    test('409: enunciado repetido', async () => {
        const res = await conToken('post', '/api/preguntas', tokenAdmin).send(nueva);
        expect(res.status).toBe(409);
    });

    test('400: falta un campo', async () => {
        const res = await conToken('post', '/api/preguntas', tokenAdmin).send({ ...nueva, correcta: '  ' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('El campo correcta es obligatorio');
    });

    test('200: edita la pregunta', async () => {
        const res = await conToken('put', `/api/preguntas/${id}`, tokenAdmin)
            .send({ ...nueva, dificultad: 'medio' });
        expect(res.status).toBe(200);
        expect(res.body.dificultad).toBe('medio');
    });

    test('200 al eliminar y 404 al volver a consultarla', async () => {
        expect((await conToken('delete', `/api/preguntas/${id}`, tokenAdmin)).status).toBe(200);
        expect((await conToken('get', `/api/preguntas/${id}`, tokenAdmin)).status).toBe(404);
    });

    test('404: editar una pregunta que no existe', async () => {
        const res = await conToken('put', '/api/preguntas/99999', tokenAdmin).send(nueva);
        expect(res.status).toBe(404);
    });

    test('404 en JSON para una ruta de API inexistente', async () => {
        const res = await request(app).get('/api/no-existe');
        expect(res.status).toBe(404);
        expect(res.type).toBe('application/json');
    });
});

describe('Cuestionario como estudiante', () => {
    const filtro = { categoria: 'html', dificultad: 'facil' };

    test('las preguntas llegan sin la respuesta correcta', async () => {
        const res = await conToken('get', '/api/preguntas', tokenEstudiante).query(filtro);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(3);
        expect(res.body[0].opciones).toHaveLength(3);
        expect(res.body[0]).not.toHaveProperty('correcta');
    });

    test('el admin recibe la correcta y también las opciones para responder', async () => {
        const res = await conToken('get', '/api/preguntas', tokenAdmin).query(filtro);
        expect(res.body[0]).toHaveProperty('correcta');
        expect(res.body[0].opciones).toHaveLength(3);
    });

    test('el servidor calcula el puntaje y el intento es privado', async () => {
        const { body: preguntas } = await conToken('get', '/api/preguntas', tokenAdmin).query(filtro);
        const respuestas = [
            { pregunta_id: preguntas[0].id, respuesta: preguntas[0].correcta },
            { pregunta_id: preguntas[1].id, respuesta: preguntas[1].incorrecta_1 }
        ];

        const res = await conToken('post', '/api/intentos', tokenEstudiante)
            .send({ ...filtro, respuestas, puntuacion: 3 });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ puntuacion: 1, total: 3 });

        const propio = await conToken('get', `/api/intentos/${res.body.id}`, tokenEstudiante);
        const ajeno = await conToken('get', `/api/intentos/${res.body.id}`, tokenAdmin);
        expect(propio.body.detalle[2].respuesta).toBe('Sin respuesta');
        expect(ajeno.status).toBe(404);
    });
});
