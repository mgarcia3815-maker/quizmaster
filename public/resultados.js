exigirSesion();

const nombreEstudiante = document.querySelector('#nombre-estudiante');
const puntuacionHTML = document.querySelector('#puntuacion');
const porcentajeHTML = document.querySelector('#porcentaje');
const revisionHTML = document.querySelector('#revision');
const historialHTML = document.querySelector('#historial');

const NOMBRES = {
    html: 'HTML', css: 'CSS', javascript: 'JavaScript',
    facil: 'Fácil', medio: 'Medio', dificil: 'Difícil'
};

function mostrarIntento(intento) {
    const porcentaje = Math.round((intento.puntuacion / intento.total) * 100);

    puntuacionHTML.textContent =
        `${intento.puntuacion} de ${intento.total} respuestas correctas`;
    porcentajeHTML.textContent = `${porcentaje}%`;

    revisionHTML.replaceChildren();
    intento.detalle.forEach((respuesta, indice) => {
        const contenedor = document.createElement('article');
        const pregunta = document.createElement('h4');
        const respuestaUsuario = document.createElement('p');
        const respuestaCorrecta = document.createElement('p');
        const estado = document.createElement('p');

        pregunta.textContent = `Pregunta ${indice + 1}: ${respuesta.pregunta}`;
        respuestaUsuario.textContent = `Tu respuesta: ${respuesta.respuesta}`;
        respuestaCorrecta.textContent = `Respuesta correcta: ${respuesta.correcta}`;
        estado.textContent = respuesta.esCorrecta
            ? '¡Respuesta correcta!'
            : 'Respuesta incorrecta';

        contenedor.append(pregunta, respuestaUsuario, respuestaCorrecta, estado);
        revisionHTML.appendChild(contenedor);
    });
}

function mostrarHistorial(intentos) {
    historialHTML.replaceChildren(...intentos.map((intento) => {
        const elemento = document.createElement('li');
        const enlace = document.createElement('a');
        // SQLite guarda la fecha en UTC; con la Z el navegador la pasa a la hora local
        const fecha = new Date(intento.creado_en.replace(' ', 'T') + 'Z');
        enlace.href = `resultados.html?id=${intento.id}`;
        enlace.textContent = `${NOMBRES[intento.categoria]} ${NOMBRES[intento.dificultad]}: ` +
            `${intento.puntuacion} de ${intento.total} (${fecha.toLocaleString('es-EC')})`;
        elemento.appendChild(enlace);
        return elemento;
    }));
}

async function iniciar() {
    nombreEstudiante.textContent = `Estudiante: ${obtenerSesion().usuario.nombre}`;
    try {
        const intentos = await pedirApi('/intentos');
        if (intentos.length === 0) {
            puntuacionHTML.textContent = 'Primero debes completar un cuestionario.';
            historialHTML.textContent = 'Todavía no hay intentos.';
            return;
        }
        mostrarHistorial(intentos);

        // Sin id en la dirección se muestra el intento más reciente
        const id = new URLSearchParams(window.location.search).get('id') || intentos[0].id;
        mostrarIntento(await pedirApi(`/intentos/${encodeURIComponent(id)}`));
    } catch (err) {
        puntuacionHTML.textContent = err.message;
    }
}

if (obtenerSesion()) iniciar();
