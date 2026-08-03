const formulario = document.getElementById("formulario");
const resultado = document.getElementById("resultado");

const frases = [
"🤝 Las relaciones positivas fortalecen nuestro bienestar.",
"🌟 Una buena comunicación abre muchas puertas.",
"😊 Escuchar es tan importante como hablar.",
"💬 Las habilidades sociales mejoran con la práctica.",
"🚀 Cada interacción es una oportunidad para crecer."
];

cargarHistorial();

formulario.addEventListener("submit", function(e){

    e.preventDefault();

    let selects = document.querySelectorAll("select");

    let total = 0;

    selects.forEach(select=>{
        total += Number(select.value);
    });

    const respuesta =
    document.getElementById("respuestaAbierta")
    .value.trim();

    let puntosExtra = 0;

    if(respuesta.length < 20){
        puntosExtra = 1;
    }
    else if(respuesta.length < 80){
        puntosExtra = 3;
    }
    else{
        puntosExtra = 5;
    }

    total += puntosExtra;

    let nivel = "";
    let emoji = "";
    let valor = 0;
    let consejo = "";

    if(total <= 19){

        nivel = "Muy Bajo";
        emoji = "😟";
        valor = 1;

        consejo =
        "Practica la escucha activa y participa más en actividades grupales.";

    }
    else if(total <= 29){

        nivel = "Bajo";
        emoji = "😕";
        valor = 2;

        consejo =
        "Intenta comunicar tus ideas con mayor confianza y empatía.";

    }
    else if(total <= 39){

        nivel = "Regular";
        emoji = "😐";
        valor = 3;

        consejo =
        "Tienes buenas bases sociales, pero aún puedes mejorar tu interacción.";

    }
    else if(total <= 49){

        nivel = "Bueno";
        emoji = "🙂";
        valor = 4;

        consejo =
        "Mantienes relaciones positivas y te comunicas adecuadamente.";

    }
    else{

        nivel = "Excelente";
        emoji = "🌟";
        valor = 5;

        consejo =
        "Demuestras habilidades sociales sobresalientes y gran capacidad de colaboración.";

    }

    const frase =
    frases[Math.floor(Math.random()*frases.length)];

    resultado.style.display = "block";

    resultado.innerHTML = `
        <h1 style="font-size:70px">${emoji}</h1>

        <h2>${nivel}</h2>

        <h3>Puntaje: ${total}/55</h3>

        <p>
            ⭐ Puntos obtenidos en la pregunta abierta:
            ${puntosExtra}/5
        </p>

        <br>

        <p>💡 ${consejo}</p>

        <br>

        <p><em>${frase}</em></p>
    `;

    let historial =
    JSON.parse(
        localStorage.getItem("habilidadesSociales")
    ) || [];

    historial.push({

        fecha:new Date().toLocaleString(),

        nivel,
        emoji,
        valor,
        puntaje:total

    });

    localStorage.setItem(
        "habilidadesSociales",
        JSON.stringify(historial)
    );

    cargarHistorial();

});

function cargarHistorial(){

    let historial =
    JSON.parse(
        localStorage.getItem("habilidadesSociales")
    ) || [];

    const timeline =
    document.getElementById("timeline");

    timeline.innerHTML = "";

    historial.slice().reverse().forEach(item=>{

        timeline.innerHTML += `

        <div class="timeline-item">

            <div class="fecha">
                📅 ${item.fecha}
            </div>

            <div class="estado">
                ${item.emoji} ${item.nivel}
            </div>

            <div>
                Puntaje: ${item.puntaje}/55
            </div>

        </div>

        `;

    });

    document.getElementById("totalEval")
    .textContent = historial.length;

    if(historial.length > 0){

        let suma =
        historial.reduce(
            (acc,item)=>acc+item.valor,
            0
        );

        document.getElementById("promedio")
        .textContent =
        (suma/historial.length).toFixed(1);

        document.getElementById("ultimo")
        .textContent =
        historial[historial.length-1].emoji;
    }

}

function limpiarHistorial(){

    if(confirm(
        "¿Deseas eliminar todo el historial?"
    )){

        localStorage.removeItem(
            "habilidadesSociales"
        );

        location.reload();
    }

}