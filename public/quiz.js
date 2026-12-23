exigirSesion();

// Categoría y dificultad elegidas en el inicio (quiz.html?categoria=css&dificultad=facil)
const parametros = new URLSearchParams(window.location.search);
const categoria = parametros.get("categoria");
const dificultad = parametros.get("dificultad");

// Mezclar preguntas
function mezclar(array) {
    const copia = [...array];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}

let preguntas = [];
let indiceActual = 0;
let respuestas = [];
let respuestaProcesada = false;

// Elementos HTML
const saludo = document.querySelector("#saludo-estudiante");
const progreso = document.querySelector("#progreso");
const barraProgreso = document.querySelector("#barra-progreso");
const barraInterior = document.querySelector("#barra-progreso-interior");
const formulario = document.querySelector("#formulario-respuestas");
const preguntaElemento = document.querySelector("#pregunta");
const opcionesElemento = document.querySelector("#opciones");
const mensaje = document.querySelector("#mensaje");
const botonResponder = document.querySelector("#boton-responder");

// Mostrar pregunta
function mostrarPregunta() {
    const preguntaActual = preguntas[indiceActual];

    preguntaElemento.textContent = preguntaActual.enunciado;
    opcionesElemento.replaceChildren();
    mensaje.textContent = "";

    progreso.textContent = `Pregunta ${indiceActual + 1} de ${preguntas.length}`;

    const porcentajeProgreso =
        Math.round(((indiceActual + 1) / preguntas.length) * 100);

    barraInterior.style.width = `${porcentajeProgreso}%`;
    barraProgreso.setAttribute("aria-valuenow", porcentajeProgreso);

    const opcionesMezcladas = mezclar(preguntaActual.opciones);

    opcionesMezcladas.forEach((opcion) => {
        const etiqueta = document.createElement("label");
        const radio = document.createElement("input");

        radio.type = "radio";
        radio.name = "respuesta";
        radio.value = opcion;
        radio.required = true;

        etiqueta.appendChild(radio);
        etiqueta.appendChild(document.createTextNode(" " + opcion));

        opcionesElemento.appendChild(etiqueta);
    });
}

// Comprobar respuesta
formulario.addEventListener("submit", async function(evento) {
    evento.preventDefault();

    // Si ya respondió, avanzar
    if (respuestaProcesada) {
        indiceActual++;

        if (indiceActual < preguntas.length) {
            respuestaProcesada = false;
            mostrarPregunta();
            botonResponder.textContent = "Confirmar respuesta";
            preguntaElemento.focus();
        } else {
            await finalizarQuiz();
        }

        return;
    }

    // Obtener respuesta seleccionada
    const seleccionada = document.querySelector(
        'input[name="respuesta"]:checked'
    );

    if (!seleccionada) {
        mensaje.textContent = "Selecciona una respuesta antes de continuar.";
        return;
    }

    const preguntaActual = preguntas[indiceActual];

    // El servidor dice si es correcta: el navegador no conoce la respuesta de antemano
    botonResponder.disabled = true;
    let resultado;
    try {
        resultado = await pedirApi(`/preguntas/${preguntaActual.id}/comprobaciones`, {
            method: "POST",
            body: { respuesta: seleccionada.value }
        });
    } catch (err) {
        mensaje.textContent = err.message;
        return;
    } finally {
        botonResponder.disabled = false;
    }

    mensaje.textContent = resultado.esCorrecta
        ? "¡Correcto! " + resultado.explicacion
        : "Respuesta incorrecta. La respuesta correcta es: " +
            resultado.correcta + ". " + resultado.explicacion;

    respuestas.push({ pregunta_id: preguntaActual.id, respuesta: seleccionada.value });

    // Bloquear las opciones para que la selección coincida con lo guardado
    opcionesElemento
        .querySelectorAll('input[name="respuesta"]')
        .forEach(function(radio) { radio.disabled = true; });

    // Cambiar estado del cuestionario
    respuestaProcesada = true;
    botonResponder.textContent = "Siguiente pregunta";
    botonResponder.focus();
});

// Guardar el intento en la base de datos y mostrar su revisión
async function finalizarQuiz() {
    botonResponder.disabled = true;
    try {
        const intento = await pedirApi("/intentos", {
            method: "POST",
            body: { categoria, dificultad, respuestas }
        });
        window.location.href = `resultados.html?id=${intento.id}`;
    } catch (err) {
        mensaje.textContent = err.message;
        botonResponder.disabled = false;
    }
}

function volverAlInicio(aviso) {
    sessionStorage.setItem("aviso", aviso);
    window.location.replace("index.html");
}

// Pedir las preguntas a la API e iniciar el cuestionario
async function iniciarQuiz() {
    if (!categoria || !dificultad) {
        volverAlInicio("Para comenzar, elige una categoría y una dificultad.");
        return;
    }

    try {
        const filtro = new URLSearchParams({ categoria, dificultad });
        preguntas = mezclar(await pedirApi(`/preguntas?${filtro}`));
    } catch (err) {
        // Si la sesión terminó, pedirApi ya redirigió a la página de acceso
        if (obtenerSesion()) volverAlInicio(err.message);
        return;
    }

    if (preguntas.length === 0) {
        volverAlInicio("Todavía no hay preguntas para esa categoría y dificultad.");
        return;
    }

    saludo.textContent = `¡Vamos, ${obtenerSesion().usuario.nombre}! Demuestra lo que sabes.`;
    mostrarPregunta();
}

if (obtenerSesion()) iniciarQuiz();
