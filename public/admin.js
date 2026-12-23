exigirSesion('admin');

const formulario = document.querySelector('#formulario-pregunta');
const titulo = document.querySelector('#titulo-formulario');
const errorPregunta = document.querySelector('#error-pregunta');
const botonGuardar = document.querySelector('#boton-guardar');
const botonCancelar = document.querySelector('#boton-cancelar');
const estado = document.querySelector('#estado-lista');
const lista = document.querySelector('#lista-preguntas');

const NOMBRES = {
    html: 'HTML', css: 'CSS', javascript: 'JavaScript',
    facil: 'Fácil', medio: 'Medio', dificil: 'Difícil'
};

let idEnEdicion = null; // null: el formulario crea; con un id: edita

function salirDeEdicion() {
    idEnEdicion = null;
    formulario.reset();
    errorPregunta.textContent = '';
    titulo.textContent = 'Nueva pregunta';
    botonGuardar.textContent = 'Guardar pregunta';
    botonCancelar.hidden = true;
}

function editar(pregunta) {
    idEnEdicion = pregunta.id;
    for (const campo of ['categoria', 'dificultad', 'enunciado', 'correcta',
        'incorrecta_1', 'incorrecta_2', 'explicacion']) {
        formulario.elements[campo].value = pregunta[campo];
    }
    errorPregunta.textContent = '';
    titulo.textContent = `Editar pregunta ${pregunta.id}`;
    botonGuardar.textContent = 'Guardar cambios';
    botonCancelar.hidden = false;
    titulo.focus();
}

async function eliminar(pregunta) {
    if (!window.confirm(`¿Eliminar la pregunta «${pregunta.enunciado}»?`)) return;
    try {
        await pedirApi(`/preguntas/${pregunta.id}`, { method: 'DELETE' });
        if (idEnEdicion === pregunta.id) salirDeEdicion();
        await cargarLista('Pregunta eliminada.');
    } catch (err) {
        estado.textContent = err.message;
    }
}

function crearBoton(texto, pregunta, accion) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton-secundario';
    boton.textContent = texto;
    // Sin esto, un lector de pantalla oiría «Editar» repetido sin saber de qué pregunta
    boton.setAttribute('aria-label', `${texto}: ${pregunta.enunciado}`);
    boton.addEventListener('click', () => accion(pregunta));
    return boton;
}

function crearElemento(pregunta) {
    const elemento = document.createElement('li');
    const datos = document.createElement('p');
    const enunciado = document.createElement('h3');
    const correcta = document.createElement('p');
    const acciones = document.createElement('div');

    datos.textContent = `${NOMBRES[pregunta.categoria]} · ${NOMBRES[pregunta.dificultad]}`;
    enunciado.textContent = pregunta.enunciado;
    correcta.textContent = `Correcta: ${pregunta.correcta}`;
    acciones.className = 'acciones';
    acciones.append(
        crearBoton('Editar', pregunta, editar),
        crearBoton('Eliminar', pregunta, eliminar)
    );

    elemento.append(enunciado, datos, correcta, acciones);
    return elemento;
}

async function cargarLista(mensaje = '') {
    const preguntas = await pedirApi('/preguntas');
    lista.replaceChildren(...preguntas.reverse().map(crearElemento));
    estado.textContent = `${mensaje} ${preguntas.length} preguntas en la base de datos.`.trim();
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    errorPregunta.textContent = '';
    const body = Object.fromEntries(new FormData(formulario));
    const editando = idEnEdicion !== null;
    try {
        await pedirApi(editando ? `/preguntas/${idEnEdicion}` : '/preguntas', {
            method: editando ? 'PUT' : 'POST',
            body
        });
        salirDeEdicion();
        await cargarLista(editando ? 'Cambios guardados.' : 'Pregunta creada.');
    } catch (err) {
        errorPregunta.textContent = err.message;
    }
});

botonCancelar.addEventListener('click', salirDeEdicion);

if (obtenerSesion()?.usuario.rol === 'admin') {
    cargarLista().catch((err) => { estado.textContent = err.message; });
}
