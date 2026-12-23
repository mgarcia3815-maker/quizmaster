// Preguntas iniciales: son las 27 que en el medio ciclo estaban en el arreglo de quiz.js.
// db.js las inserta solo si la tabla preguntas está vacía.
module.exports = [
    {
        categoria: "html",
        dificultad: "facil",
        enunciado: "¿Qué significa HTML?",
        correcta: "HyperText Markup Language",
        incorrecta_1: "HighText Machine Language",
        incorrecta_2: "HyperTool Multi Language",
        explicacion: "HTML significa HyperText Markup Language y se utiliza para estructurar páginas web."
    },
    {
        categoria: "html",
        dificultad: "facil",
        enunciado: "¿Qué etiqueta se utiliza para crear un párrafo?",
        correcta: "<p>",
        incorrecta_1: "<h1>",
        incorrecta_2: "<div>",
        explicacion: "La etiqueta <p> permite crear párrafos de texto."
    },
    {
        categoria: "html",
        dificultad: "facil",
        enunciado: "¿Qué etiqueta permite insertar una imagen?",
        correcta: "<img>",
        incorrecta_1: "<image>",
        incorrecta_2: "<picture-text>",
        explicacion: "La etiqueta <img> permite insertar imágenes en una página web."
    },
    {
        categoria: "html",
        dificultad: "medio",
        enunciado: "¿Qué atributo se utiliza para indicar la dirección de una imagen?",
        correcta: "src",
        incorrecta_1: "href",
        incorrecta_2: "alt",
        explicacion: "El atributo src indica la ruta o dirección del archivo de imagen."
    },
    {
        categoria: "html",
        dificultad: "medio",
        enunciado: "¿Qué etiqueta se utiliza para crear un enlace?",
        correcta: "<a>",
        incorrecta_1: "<link>",
        incorrecta_2: "<url>",
        explicacion: "La etiqueta <a> permite crear enlaces hacia otras páginas o recursos."
    },
    {
        categoria: "html",
        dificultad: "medio",
        enunciado: "¿Qué elemento representa el contenido principal de una página?",
        correcta: "<main>",
        incorrecta_1: "<footer>",
        incorrecta_2: "<aside>",
        explicacion: "El elemento <main> identifica el contenido principal del documento."
    },
    {
        categoria: "html",
        dificultad: "dificil",
        enunciado: "¿Qué atributo permite relacionar una etiqueta label con un campo de formulario?",
        correcta: "for",
        incorrecta_1: "name",
        incorrecta_2: "target",
        explicacion: "El atributo for de label debe coincidir con el id del campo asociado."
    },
    {
        categoria: "html",
        dificultad: "dificil",
        enunciado: "¿Qué atributo de un formulario define el método de envío de datos?",
        correcta: "method",
        incorrecta_1: "action",
        incorrecta_2: "enctype",
        explicacion: "El atributo method define cómo se envían los datos, por ejemplo mediante GET o POST."
    },
    {
        categoria: "html",
        dificultad: "dificil",
        enunciado: "¿Qué atributo permite que un campo de formulario no pueda enviarse vacío?",
        correcta: "required",
        incorrecta_1: "placeholder",
        incorrecta_2: "disabled",
        explicacion: "El atributo required establece que el campo debe completarse antes de enviar el formulario."
    },
    {
        categoria: "css",
        dificultad: "facil",
        enunciado: "¿Para qué se utiliza CSS?",
        correcta: "Para dar estilo a las páginas web",
        incorrecta_1: "Para crear bases de datos",
        incorrecta_2: "Para programar servidores",
        explicacion: "CSS permite controlar colores, tamaños, espacios y presentación de los elementos."
    },
    {
        categoria: "css",
        dificultad: "facil",
        enunciado: "¿Qué propiedad cambia el color del texto?",
        correcta: "color",
        incorrecta_1: "background",
        incorrecta_2: "font-size",
        explicacion: "La propiedad color define el color del texto."
    },
    {
        categoria: "css",
        dificultad: "facil",
        enunciado: "¿Qué símbolo se utiliza para seleccionar una clase en CSS?",
        correcta: ".",
        incorrecta_1: "#",
        incorrecta_2: "*",
        explicacion: "El punto permite seleccionar elementos mediante una clase."
    },
    {
        categoria: "css",
        dificultad: "medio",
        enunciado: "¿Qué propiedad permite cambiar el espacio interno de un elemento?",
        correcta: "padding",
        incorrecta_1: "margin",
        incorrecta_2: "border",
        explicacion: "Padding controla el espacio entre el contenido y el borde del elemento."
    },
    {
        categoria: "css",
        dificultad: "medio",
        enunciado: "¿Qué propiedad permite organizar elementos con Flexbox?",
        correcta: "display: flex",
        incorrecta_1: "position: fixed",
        incorrecta_2: "float: left",
        explicacion: "Display: flex activa el modelo Flexbox para organizar elementos."
    },
    {
        categoria: "css",
        dificultad: "medio",
        enunciado: "¿Qué propiedad modifica el tamaño de la letra?",
        correcta: "font-size",
        incorrecta_1: "text-align",
        incorrecta_2: "font-style",
        explicacion: "Font-size permite definir el tamaño del texto."
    },
    {
        categoria: "css",
        dificultad: "dificil",
        enunciado: "¿Qué propiedad permite definir columnas en CSS Grid?",
        correcta: "grid-template-columns",
        incorrecta_1: "flex-direction",
        incorrecta_2: "column-gap",
        explicacion: "Grid-template-columns define la cantidad y el tamaño de las columnas."
    },
    {
        categoria: "css",
        dificultad: "dificil",
        enunciado: "¿Qué unidad relativa depende del tamaño de fuente del elemento raíz?",
        correcta: "rem",
        incorrecta_1: "em",
        incorrecta_2: "px",
        explicacion: "La unidad rem se calcula con respecto al tamaño de fuente del elemento raíz HTML."
    },
    {
        categoria: "css",
        dificultad: "dificil",
        enunciado: "¿Qué pseudoclase se activa cuando el cursor pasa sobre un elemento?",
        correcta: ":hover",
        incorrecta_1: "::before",
        incorrecta_2: ":checked",
        explicacion: "La pseudoclase :hover aplica estilos cuando el puntero está sobre un elemento."
    },
    {
        categoria: "javascript",
        dificultad: "facil",
        enunciado: "¿Qué palabra se utiliza para declarar una variable que puede cambiar?",
        correcta: "let",
        incorrecta_1: "const",
        incorrecta_2: "static",
        explicacion: "Let permite declarar variables cuyo valor puede modificarse."
    },
    {
        categoria: "javascript",
        dificultad: "facil",
        enunciado: "¿Qué función muestra un mensaje emergente?",
        correcta: "alert()",
        incorrecta_1: "print()",
        incorrecta_2: "promptText()",
        explicacion: "Alert muestra una ventana emergente con un mensaje."
    },
    {
        categoria: "javascript",
        dificultad: "facil",
        enunciado: "¿Qué símbolo se utiliza para escribir comentarios de una línea?",
        correcta: "//",
        incorrecta_1: "<!-- -->",
        incorrecta_2: "**",
        explicacion: "Las dos barras permiten escribir comentarios de una sola línea."
    },
    {
        categoria: "javascript",
        dificultad: "medio",
        enunciado: "¿Qué método permite seleccionar un elemento por su ID?",
        correcta: "document.getElementById()",
        incorrecta_1: "document.getElementsByClassName()",
        incorrecta_2: "document.createElement()",
        explicacion: "Este método busca y devuelve el elemento que tiene el ID indicado."
    },
    {
        categoria: "javascript",
        dificultad: "medio",
        enunciado: "¿Qué estructura permite repetir instrucciones mientras se cumpla una condición?",
        correcta: "while",
        incorrecta_1: "if",
        incorrecta_2: "switch",
        explicacion: "El ciclo while repite instrucciones mientras su condición sea verdadera."
    },
    {
        categoria: "javascript",
        dificultad: "medio",
        enunciado: "¿Qué método agrega un elemento al final de un arreglo?",
        correcta: "push()",
        incorrecta_1: "pop()",
        incorrecta_2: "shift()",
        explicacion: "Push agrega uno o varios elementos al final de un arreglo."
    },
    {
        categoria: "javascript",
        dificultad: "dificil",
        enunciado: "¿Qué método permite ejecutar una función cuando ocurre un evento?",
        correcta: "addEventListener()",
        incorrecta_1: "querySelector()",
        incorrecta_2: "innerHTML",
        explicacion: "AddEventListener registra una función que se ejecutará cuando ocurra un evento."
    },
    {
        categoria: "javascript",
        dificultad: "dificil",
        enunciado: "¿Qué devuelve una función que no tiene una instrucción return?",
        correcta: "undefined",
        incorrecta_1: "null",
        incorrecta_2: "false",
        explicacion: "En JavaScript, una función sin return devuelve undefined."
    },
    {
        categoria: "javascript",
        dificultad: "dificil",
        enunciado: "¿Qué método transforma un texto JSON en un objeto de JavaScript?",
        correcta: "JSON.parse()",
        incorrecta_1: "JSON.stringify()",
        incorrecta_2: "JSON.object()",
        explicacion: "JSON.parse convierte una cadena JSON en un valor de JavaScript."
    }
];
