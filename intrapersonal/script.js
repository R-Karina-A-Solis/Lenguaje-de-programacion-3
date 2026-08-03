const preguntas = [

"Reconozco fácilmente mis emociones y sentimientos.",
"Reflexiono sobre mis acciones y decisiones.",
"Conozco mis fortalezas personales.",
"Identifico mis áreas de mejora sin dificultad.",
"Suelo establecer metas personales claras.",
"Analizo las causas de mis éxitos y fracasos.",
"Me siento cómodo pasando tiempo a solas reflexionando.",
"Comprendo cómo mis emociones influyen en mis decisiones.",
"Aprendo de mis experiencias pasadas.",
"Reconozco cuándo necesito ayuda o apoyo.",
"Soy consciente de mis valores personales.",
"Pienso antes de actuar en situaciones importantes.",
"Evalúo constantemente mi crecimiento personal.",
"Identifico qué actividades me motivan realmente.",
"Comprendo cómo reacciono ante el estrés.",
"Soy capaz de controlar mis impulsos.",
"Me adapto a los cambios reflexionando sobre ellos.",
"Reconozco cuándo estoy actuando de acuerdo con mis objetivos.",
"Me esfuerzo por mejorar continuamente.",
"Dedico tiempo a conocerme mejor."

];

let preguntaActual = 0;
let puntaje = 0;

const pregunta = document.getElementById("pregunta");
const contador = document.getElementById("contador");
const porcentaje = document.getElementById("porcentaje");
const avance = document.getElementById("avance");

mostrarPregunta();

function mostrarPregunta(){

    pregunta.textContent =
    preguntas[preguntaActual];

    contador.textContent =
    `Pregunta ${preguntaActual + 1} de ${preguntas.length}`;

    let progreso =
    ((preguntaActual + 1) / preguntas.length) * 100;

    porcentaje.textContent =
    Math.round(progreso) + "%";

    avance.style.width =
    progreso + "%";
}

function responder(valor){

    puntaje += valor;

    preguntaActual++;

    if(preguntaActual < preguntas.length){

        mostrarPregunta();

    }else{

        mostrarResultado();
    }
}

function mostrarResultado(){

    let nivel = "";
    let descripcion = "";
    let recomendacion = "";

    if(puntaje <= 39){

        nivel = "Bajo";

        descripcion =
        "Actualmente el autoconocimiento y la reflexión personal requieren mayor desarrollo.";

        recomendacion =
        "Practica la autoevaluación, el establecimiento de metas y la reflexión diaria.";

    }
    else if(puntaje <= 59){

        nivel = "Moderado";

        descripcion =
        "Presentas algunas habilidades de autoconocimiento y análisis personal.";

        recomendacion =
        "Profundiza en la identificación de emociones y objetivos personales.";

    }
    else if(puntaje <= 79){

        nivel = "Alto";

        descripcion =
        "Tienes una buena capacidad para comprender tus emociones y motivaciones.";

        recomendacion =
        "Continúa fortaleciendo tu crecimiento personal y liderazgo interior.";

    }
    else{

        nivel = "Muy Alto";

        descripcion =
        "La inteligencia intrapersonal es una de tus fortalezas más desarrolladas.";

        recomendacion =
        "Posees una gran capacidad de autoconocimiento, reflexión y gestión personal.";

    }

    document.getElementById("evaluacion").style.display = "none";

    document.getElementById("resultado").innerHTML =

    `<div class="resultado">

        <h2>🧘 Resultado de la Evaluación</h2>

        <div class="puntaje">
            ${puntaje} / 100
        </div>

        <div class="nivel">
            Nivel: <strong>${nivel}</strong>
        </div>

        <p>${descripcion}</p>

        <br>

        <p><strong>Recomendación:</strong> ${recomendacion}</p>

        <br>

        <button onclick="location.reload()">
            Realizar nuevamente
        </button>

    </div>`;
}