const preguntas = [

{
pregunta:"¿Cuántos lados tenía la figura observada?",
opciones:["3","4","5","6"],
correcta:"5"
},

{
pregunta:"¿La figura tenía forma similar a?",
opciones:["Triángulo","Pentágono","Rectángulo","Círculo"],
correcta:"Pentágono"
},

{
pregunta:"¿La figura era más alta que ancha?",
opciones:["Sí","No"],
correcta:"No"
}

];

let indice = 0;
let puntaje = 0;

const btn =
document.getElementById("btnComenzar");

btn.addEventListener("click", iniciar);

function iniciar(){

    btn.style.display = "none";

    setTimeout(()=>{

        document.getElementById(
        "figuraContainer").style.display="none";

        document.getElementById(
        "preguntaArea").style.display="block";

        mostrarPregunta();

    },5000);
}

function mostrarPregunta(){

    let p = preguntas[indice];

    document.getElementById("pregunta")
    .textContent = p.pregunta;

    let opciones =
    document.getElementById("opciones");

    opciones.innerHTML = "";

    p.opciones.forEach(op=>{

        let boton =
        document.createElement("button");

        boton.className = "opcion";

        boton.textContent = op;

        boton.onclick = ()=> verificar(op);

        opciones.appendChild(boton);

    });
}

function verificar(respuesta){

    if(respuesta ===
    preguntas[indice].correcta){

        puntaje++;
    }

    indice++;

    if(indice < preguntas.length){

        mostrarPregunta();

    }else{

        finalizar();
    }
}

function finalizar(){

    let nivel="";

    if(puntaje === 3){

        nivel = "Muy Alto";

    }else if(puntaje === 2){

        nivel = "Alto";

    }else if(puntaje === 1){

        nivel = "Moderado";

    }else{

        nivel = "Bajo";
    }

    document.getElementById("juego")
    .style.display = "none";

    document.getElementById("resultado")
    .innerHTML = `

    <div class="resultado">

        <h2>Resultado</h2>

        <h3>${puntaje}/3 respuestas correctas</h3>

        <p>
        Nivel de desarrollo visual-espacial:
        <strong>${nivel}</strong>
        </p>

        <p>
        Esta inteligencia está relacionada con la capacidad
        para visualizar objetos, interpretar espacios,
        reconocer patrones visuales y orientarse en el entorno.
        </p>

        <button onclick="location.reload()">
        Repetir Evaluación
        </button>

    </div>
    `;
}