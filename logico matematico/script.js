const preguntas = [

"Me gusta resolver problemas complejos.",
"Disfruto analizar datos y estadísticas.",
"Me resulta fácil identificar patrones.",
"Me interesan las matemáticas y la lógica.",
"Suelo buscar explicaciones racionales a los problemas.",
"Me gusta organizar información en tablas o gráficos.",
"Disfruto los acertijos y rompecabezas.",
"Analizo ventajas y desventajas antes de decidir.",
"Me gusta trabajar con números.",
"Encuentro soluciones eficientes a los problemas.",
"Disfruto interpretar resultados de investigaciones.",
"Me gusta realizar cálculos mentales.",
"Suelo planificar antes de actuar.",
"Me interesa la programación o la tecnología.",
"Comparo alternativas antes de elegir.",
"Me gusta descubrir cómo funcionan las cosas.",
"Analizo información objetivamente.",
"Disfruto resolver desafíos intelectuales.",
"Me siento cómodo interpretando gráficos.",
"Utilizo el razonamiento para tomar decisiones."

];


let preguntaActual = 0;
let puntaje = 0;

const pregunta = document.getElementById("pregunta");
const contador = document.getElementById("contador");
const avance = document.getElementById("avance");

mostrarPregunta();

function mostrarPregunta(){

    pregunta.textContent =
    preguntas[preguntaActual];

    contador.textContent =
    `Pregunta ${preguntaActual + 1} de ${preguntas.length}`;

    avance.style.width =
    ((preguntaActual + 1) / preguntas.length) * 100 + "%";
}

function responder(valor){

    puntaje += valor;

    preguntaActual++;

    if(preguntaActual < preguntas.length){
        mostrarPregunta();
    }
    else{
        mostrarResultado();
    }
}

function mostrarResultado(){

    let nivel = "";
    let interpretacion = "";
    let fortalezas = "";

    if(puntaje <= 39){

        nivel = "Nivel Bajo";

        interpretacion =
        "La inteligencia lógico-matemática no es actualmente una de tus áreas predominantes.";

        fortalezas =
        "Se recomienda practicar actividades de razonamiento, análisis y resolución de problemas.";

    }else if(puntaje <= 59){

        nivel = "Nivel Moderado";

        interpretacion =
        "Presentas algunas características relacionadas con el pensamiento lógico y analítico.";

        fortalezas =
        "Puedes fortalecer esta inteligencia mediante ejercicios de lógica, estadística y planificación.";

    }else if(puntaje <= 79){

        nivel = "Nivel Alto";

        interpretacion =
        "Posees buenas habilidades para analizar información y resolver problemas.";

        fortalezas =
        "Destacas en el razonamiento lógico y la toma de decisiones fundamentadas.";

    }else{

        nivel = "Nivel Muy Alto";

        interpretacion =
        "La inteligencia lógico-matemática es una de tus fortalezas más desarrolladas.";

        fortalezas =
        "Tienes gran capacidad para analizar, interpretar datos, resolver problemas complejos y pensar estratégicamente.";

    }

    document.querySelector(".card").style.display = "none";

    document.getElementById("resultadoFinal").innerHTML =

    `<div class="resultado">

        <h2>Resultado de la Evaluación</h2>

        <p class="puntaje">${puntaje} / 100</p>

        <p><strong>Nivel:</strong> ${nivel}</p>

        <p>${interpretacion}</p>

        <p>${fortalezas}</p>

        <br>

        <button onclick="location.reload()">
            Realizar nuevamente
        </button>

    </div>`;
}