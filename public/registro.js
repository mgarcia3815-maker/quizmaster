const formularioRegistro = document.querySelector('#formulario-registro');
const errorRegistro = document.querySelector('#error-registro');

formularioRegistro.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    errorRegistro.textContent = '';
    const datos = Object.fromEntries(new FormData(formularioRegistro));
    try {
        await pedirApi('/auth/registro', { method: 'POST', body: datos });
        await entrar(datos.correo, datos.password);
    } catch (err) {
        errorRegistro.textContent = err.message;
    }
});
