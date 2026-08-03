const preguntas = [

"Aprendo mejor cuando realizo actividades prácticas.",
"Me gusta participar en deportes o actividades físicas.",
"Tengo buena coordinación corporal.",
"Disfruto construir, reparar o manipular objetos.",
"Me resulta fácil aprender movimientos nuevos.",
"Utilizo gestos y movimientos al comunicarme.",
"Me siento cómodo realizando actividades manuales.",
"Prefiero experimentar antes que solo leer instrucciones.",
"Disfruto actividades que requieren precisión física.",
"Me adapto rápidamente a nuevas actividades motrices.",
"Me gusta bailar o seguir ritmos con el cuerpo.",
"Soy consciente de mi postura y movimientos.",
"Aprendo habilidades físicas con facilidad.",
"Me gusta trabajar con herramientas o materiales.",
"Suelo expresar emociones mediante movimientos corporales.",
"Me resulta sencillo coordinar manos y ojos.",
"Disfruto actividades al aire libre.",
"Me considero una persona activa físicamente.",
"Prefiero aprender haciendo que observando.",
"Me gusta enfrentar retos que involucren destreza física."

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

    }else{

        mostrarResultado();
    }
}

function mostrarResultado(){

    let nivel="";
    let descripcion="";
    let recomendacion="";

    if(puntaje <= 39){

        nivel="Bajo";

        descripcion=
        "Las actividades corporales y prácticas no son actualmente una de tus principales fortalezas.";

        recomendacion=
        "Realiza actividades deportivas, manuales o artísticas para fortalecer esta inteligencia.";

    }
    else if(puntaje <= 59){

        nivel="Moderado";

        descripcion=
        "Presentas algunas habilidades relacionadas con el control corporal y el aprendizaje práctico.";

        recomendacion=
        "Incrementa tu participación en actividades físicas y experiencias prácticas.";

    }
    else if(puntaje <= 79){

        nivel="Alto";

        descripcion=
        "Posees buenas capacidades de coordinación y aprendizaje mediante la acción.";

        recomendacion=
        "Podrías destacar en deportes, danza, artes escénicas o actividades técnicas.";

    }
    else{

        nivel="Muy Alto";

        descripcion=
        "La inteligencia corporal-cinestésica constituye una de tus fortalezas más desarrolladas.";

        recomendacion=
        "Tienes gran potencial para actividades que requieren coordinación, precisión, movimiento y expresión corporal.";

    }

    document.getElementById("evaluacion").style.display="none";

    document.getElementById("resultado").innerHTML=`

    <div class="resultado">

        <h2>🏆 Resultado de la Evaluación</h2>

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