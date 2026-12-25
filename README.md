# QuizMaster

Cuestionario web para practicar HTML, CSS y JavaScript, con tres niveles de dificultad y retroalimentación inmediata. En el medio ciclo era un sitio estático; ahora es una aplicación cliente-servidor con API REST (Node.js y Express), base de datos SQLite y cuentas con roles.

Aplicación publicada: https://quizmaster-zjhi.onrender.com

## Roles

- **Estudiante:** responde cuestionarios y consulta sus propios intentos.
- **Admin:** además, crea, edita y elimina preguntas.

## Instalar y ejecutar

Requiere Node.js 22 o superior.

1. Instalar las dependencias: `npm install`
2. Copiar `.env.example` como `.env` y completar los valores. Para generar `JWT_SECRET`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. Iniciar: `npm start` (o `npm run dev` para reiniciar al guardar cambios)
4. Abrir http://localhost:3000

Al arrancar se crean las tablas, las 27 preguntas iniciales y las cuentas definidas en `.env`.

## Probar

- `npm test`: pruebas automatizadas con Jest y Supertest, sobre una base en memoria.
- `pruebas.http`: peticiones manuales con la extensión REST Client de VS Code.

## API

| Método | Ruta | Rol | Éxito | Errores |
| --- | --- | --- | --- | --- |
| POST | /api/auth/registro | público | 201 | 400, 409 |
| POST | /api/auth/login | público | 200 | 400, 401 |
| GET | /api/preguntas | con sesión | 200 | 400, 401 |
| GET | /api/preguntas/:id | con sesión | 200 | 401, 404 |
| POST | /api/preguntas/:id/comprobaciones | con sesión | 200 | 400, 401, 404 |
| POST | /api/preguntas | admin | 201 | 400, 401, 403, 409 |
| PUT | /api/preguntas/:id | admin | 200 | 400, 401, 403, 404, 409 |
| DELETE | /api/preguntas/:id | admin | 200 | 401, 403, 404 |
| POST | /api/intentos | con sesión | 201 | 400, 401, 404 |
| GET | /api/intentos | con sesión | 200 | 401 |
| GET | /api/intentos/:id | con sesión, solo los propios | 200 | 401, 404 |

## Estructura

- `server.js`: lee el entorno e inicia el servidor.
- `src/app.js`: configura Express. `src/db.js`: tablas y datos iniciales. `src/validaciones.js`: reglas de los datos.
- `src/middleware/auth.js`: `verificarToken` (401) y `permitirRoles` (403).
- `src/rutas/`: un archivo por recurso.
- `public/`: front-end. `api.js` concentra las llamadas con `fetch()`.
- `tests/`: pruebas automatizadas.

## Desplegar en Render

1. Crear un Web Service conectado a este repositorio, con entorno Docker y plan gratuito.
2. Definir las variables `JWT_SECRET`, `ADMIN_CORREO`, `ADMIN_PASSWORD`, `DEMO_CORREO` y `DEMO_PASSWORD`. Render asigna `PORT`.
3. Desplegar y abrir la URL.

Limitación del plan gratuito: el disco no es permanente. Cuando el servicio se reinicia o se suspende por inactividad, la base vuelve a su estado inicial y se pierden las cuentas registradas, los intentos y las preguntas añadidas. Las cuentas definidas en variables de entorno se crean de nuevo.

## Integrantes

- García Cedeño María Fernanda
- Godoy Palacios Pablo Alexander
- Daniel Alejandro Alcívar Bazurto
- Rider Alexander Moreira Vélez
- Jorge Francisco García Delgado
- Uso de herramientas de IA: se usó Claude (Anthropic) como asistente; el detalle está en el informe.
