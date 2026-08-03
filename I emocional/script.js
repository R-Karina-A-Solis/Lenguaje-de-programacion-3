const formulario = document.getElementById("formulario");
const resultado = document.getElementById("resultado");

cargarHistorial();

formulario.addEventListener("submit", function(e){

e.preventDefault();

const respuestas = document.querySelectorAll("select");

let total = 0;

respuestas.forEach(r=>{
total += Number(r.value);
});

let nivel = "";
let emoji = "";
let consejo = "";
let valor = 0;

if(total <= 7){
nivel="Muy Bajo";
emoji="😢";
valor=1;
consejo="Busca actividades que te ayuden a relajarte y conversa con personas de confianza.";
}
else if(total <= 12){
nivel="Bajo";
emoji="😕";
valor=2;
consejo="Intenta descansar mejor y dedicar tiempo a actividades que disfrutes.";
}
else if(total <= 18){
nivel="Regular";
emoji="😐";
valor=3;
consejo="Tu estado emocional es estable, pero aún puedes fortalecer tu bienestar.";
}
else if(total <= 22){
nivel="Bueno";
emoji="🙂";
valor=4;
consejo="Continúa realizando actividades positivas que favorezcan tu bienestar.";
}
else{
nivel="Excelente";
emoji="😄";
valor=5;
consejo="Mantén tus hábitos positivos y sigue cuidando tu salud emocional.";
}

resultado.style.display="block";

resultado.innerHTML=`
<h1>${emoji}</h1>
<h2>${nivel}</h2>
<h3>Puntaje: ${total}/25</h3>
<br>
<p>💡 ${consejo}</p>
`;

let historial =
JSON.parse(localStorage.getItem("emociones")) || [];

historial.push({
fecha:new Date().toLocaleString(),
nivel,
emoji,
valor
});

localStorage.setItem(
"emociones",
JSON.stringify(historial)
);

cargarHistorial();

});

function cargarHistorial(){

let historial =
JSON.parse(localStorage.getItem("emociones")) || [];

const timeline =
document.getElementById("timeline");

timeline.innerHTML="";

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
Nivel emocional: ${item.valor}/5
</div>

</div>
`;

});

document.getElementById("totalEval").textContent =
historial.length;

if(historial.length>0){

let suma = historial.reduce(
(acc,item)=>acc+item.valor,0
);

let promedio =
(suma/historial.length).toFixed(1);

document.getElementById("promedio")
.textContent=promedio;

let ultimo =
historial[historial.length-1];

document.getElementById("ultimo")
.textContent=ultimo.emoji;

}

}

function limpiarHistorial(){

if(confirm("¿Desea eliminar todo el historial?")){

localStorage.removeItem("emociones");

location.reload();

}

}