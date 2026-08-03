const preguntas = [

"Escucho atentamente cuando otras personas hablan.",
"Comprendo fácilmente cómo se sienten los demás.",
"Disfruto trabajar en equipo.",
"Suelo ayudar a otras personas cuando lo necesitan.",
"Me resulta sencillo iniciar conversaciones.",
"Resuelvo conflictos mediante el diálogo.",
"Me adapto bien a diferentes grupos sociales.",
"Respeto opiniones distintas a las mías.",
"Soy capaz de motivar a otras personas.",
"Disfruto colaborar en proyectos grupales.",
"Reconozco emociones en los gestos y expresiones de otros.",
"Me comunico con claridad y respeto.",
"Suelo mediar cuando existen desacuerdos.",
"Las personas suelen confiar en mí.",
"Disfruto conocer personas nuevas.",
"Trabajo eficazmente con compañeros diversos.",
"Soy sensible a las necesidades de otros.",
"Me gusta participar en actividades sociales.",
"Considero las emociones de otros al tomar decisiones.",
"Construyo relaciones positivas con facilidad."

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
        "Las habilidades sociales y de interacción interpersonal requieren fortalecimiento.";

        recomendacion =
        "Practica la escucha activa, la empatía y la participación en actividades grupales.";

    }
    else if(puntaje <= 59){

        nivel = "Moderado";

        descripcion =
        "Presentas algunas capacidades para relacionarte y comprender a otras personas.";

        recomendacion =
        "Continúa desarrollando la comunicación y el trabajo colaborativo.";

    }
    else if(puntaje <= 79){

        nivel = "Alto";

        descripcion =
        "Posees buenas habilidades para relacionarte, colaborar y comprender a los demás.";

        recomendacion =
        "Potencia tus capacidades de liderazgo y mediación en equipos.";

    }
    else{

        nivel = "Muy Alto";

        descripcion =
        "La inteligencia interpersonal constituye una de tus fortalezas más destacadas.";

        recomendacion =
        "Tienes gran potencial para liderar, colaborar y establecer relaciones humanas positivas.";

    }

    document.getElementById("evaluacion").style.display = "none";

    document.getElementById("resultado").innerHTML = `

    <div class="resultado">

        <h2>🤝 Resultado de la Evaluación</h2>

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

    </div>
    `;
}