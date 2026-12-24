// Punto de entrada: lee las variables de entorno y pone el servidor a escuchar.
require('dotenv').config({ quiet: true });

if (!process.env.JWT_SECRET) {
    console.error('Falta la variable de entorno JWT_SECRET. Revisa .env.example.');
    process.exit(1);
}

const app = require('./src/app');
const puerto = process.env.PORT || 3000;

app.listen(puerto, () => {
    console.log(`QuizMaster escuchando en http://localhost:${puerto}`);
});
