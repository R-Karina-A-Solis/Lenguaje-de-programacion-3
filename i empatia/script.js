const formulario = document.getElementById("formulario");
const resultado = document.getElementById("resultado");

const frases = [
"🤝 Comprender a los demás fortalece nuestras relaciones.",
"❤️ La empatía nos permite conectar con las emociones ajenas.",
"🌱 Escuchar es una de las formas más poderosas de empatía.",
"✨ Entender a los demás es una habilidad que transforma vidas.",
"😊 La empatía construye confianza y respeto."
];

cargarHistorial();

formulario.addEventListener("submit", function(e){

e.preventDefault();

let selects = document.querySelectorAll("select");
let total = 0;

selects.forEach(select=>{
total += Number(select.value);
});

let nivel="";
let emoji="";
let valor=0;
let consejo="";

if(total <= 19){
nivel="Muy Bajo";
emoji="😟";
valor=1;
consejo="Intenta escuchar más activamente y prestar atención a las emociones de quienes te rodean.";
}
else if(total <= 29){
nivel="😕 Bajo";
emoji="😕";
valor=2;
consejo="Practica ponerte en el lugar de los demás antes de emitir juicios.";
}
else if(total <= 39){
nivel="😐 Regular";
emoji="😐";
valor=3;
consejo="Tienes una base de empatía, pero aún puedes fortalecer tu comprensión emocional.";
}
else if(total <= 45){
nivel="🙂 Bueno";
emoji="🙂";
valor=4;
consejo="Generalmente comprendes y respetas las emociones de otras personas.";
}
else{
nivel="🌟 Excelente";
emoji="🌟";
valor=5;
consejo="Demuestras una gran capacidad para comprender y apoyar emocionalmente a los demás.";
}

const frase =
frases[Math.floor(Math.random()*frases.length)];

resultado.style.display="block";

resultado.innerHTML=`
<h1 style="font-size:60px">${emoji}</h1>
<h2>${nivel}</h2>
<h3>Puntaje: ${total}/50</h3>

<br>

<p>💡 ${consejo}</p>

<br>

<p><em>${frase}</em></p>
`;

let historial =
JSON.parse(localStorage.getItem("empatia")) || [];

historial.push({
fecha:new Date().toLocaleString(),
nivel,
emoji,
valor,
puntaje:total
});

localStorage.setItem(
"empatia",
JSON.stringify(historial)
);

cargarHistorial();

});

function cargarHistorial(){

let historial =
JSON.parse(localStorage.getItem("empatia")) || [];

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
Puntaje: ${item.puntaje}/50
</div>

</div>
`;

});

document.getElementById("totalEval").textContent =
historial.length;

if(historial.length > 0){

let suma =
historial.reduce((acc,item)=>acc+item.valor,0);

document.getElementById("promedio")
.textContent =
(suma/historial.length).toFixed(1);

document.getElementById("ultimo")
.textContent =
historial[historial.length-1].emoji;
}

}

function limpiarHistorial(){

if(confirm("¿Deseas eliminar todo el historial de empatía?")){

localStorage.removeItem("empatia");

location.reload();

}

}