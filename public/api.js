// Capa de acceso a la API: todas las páginas la cargan antes que su propio script.
// Lo único que queda en sessionStorage es la sesión (y avisos entre páginas), no los datos.

function obtenerSesion() {
    return JSON.parse(sessionStorage.getItem('sesion'));
}

function cerrarSesion(aviso) {
    sessionStorage.removeItem('sesion');
    if (aviso) sessionStorage.setItem('aviso', aviso);
    window.location.replace('acceso.html');
}

// Envía a la página de acceso a quien no tiene sesión. Es solo comodidad:
// la protección real está en el servidor (401 y 403).
function exigirSesion(rol) {
    const sesion = obtenerSesion();
    if (!sesion) {
        cerrarSesion('Inicia sesión para continuar.');
    } else if (rol && sesion.usuario.rol !== rol) {
        window.location.replace('index.html');
    }
}

// Hace la petición con el token y devuelve el JSON; si falla, lanza un Error con el mensaje
async function pedirApi(ruta, { method = 'GET', body } = {}) {
    const sesion = obtenerSesion();
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (sesion) headers.Authorization = `Bearer ${sesion.token}`;

    let respuesta;
    try {
        respuesta = await fetch('/api' + ruta, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new Error('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    }

    const datos = await respuesta.json().catch(() => ({}));
    if (respuesta.status === 401 && sesion) {
        cerrarSesion('Tu sesión terminó. Vuelve a iniciar sesión.');
    }
    if (!respuesta.ok) {
        throw new Error(datos.error || 'Ocurrió un error inesperado.');
    }
    return datos;
}

// Inicia sesión y abre la página que corresponde al rol (la usan acceso.js y registro.js)
async function entrar(correo, password) {
    const sesion = await pedirApi('/auth/login', { method: 'POST', body: { correo, password } });
    sessionStorage.setItem('sesion', JSON.stringify(sesion));
    window.location.href = sesion.usuario.rol === 'admin' ? 'admin.html' : 'index.html';
}

// El menú cambia según haya sesión y según el rol
function pintarSesion() {
    const menu = document.querySelector('nav');
    const sesion = obtenerSesion();

    function crearEnlace(texto, destino) {
        const enlace = document.createElement('a');
        enlace.href = destino;
        enlace.textContent = texto;
        if (window.location.pathname.endsWith('/' + destino)) {
            enlace.setAttribute('aria-current', 'page');
        }
        return enlace;
    }

    if (!sesion) {
        menu.prepend(crearEnlace('Iniciar sesión', 'acceso.html')); // primero en el menú
        return;
    }
    if (sesion.usuario.rol === 'admin') {
        menu.appendChild(crearEnlace('Administrar', 'admin.html'));
    }

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton-salir';
    boton.textContent = `Salir (${sesion.usuario.nombre})`;
    boton.addEventListener('click', () => cerrarSesion());
    menu.appendChild(boton);
}

pintarSesion();
