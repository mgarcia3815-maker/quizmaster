const formularioLogin = document.querySelector('#formulario-login');
const errorLogin = document.querySelector('#error-login');

// Aviso que dejó otra página, por ejemplo cuando expira la sesión
errorLogin.textContent = sessionStorage.getItem('aviso') || '';
sessionStorage.removeItem('aviso');

formularioLogin.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    errorLogin.textContent = '';
    const { correo, password } = Object.fromEntries(new FormData(formularioLogin));
    try {
        await entrar(correo, password);
    } catch (err) {
        errorLogin.textContent = err.message;
    }
});
