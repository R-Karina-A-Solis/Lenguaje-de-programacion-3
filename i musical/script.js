const AudioContext =
window.AudioContext ||
window.webkitAudioContext;

const audioCtx =
new AudioContext();

const preguntas = [

{
notas:[262,330,392],
correcta:"Do - Mi - Sol",
opciones:[
"Do - Mi - Sol",
"Do - Re - Mi",
"Mi - Sol - La",
"Sol - Do - Mi"
]
},

{
notas:[392,330,262],
correcta:"Sol - Mi - Do",
opciones:[
"Do - Mi - Sol",
"Sol - Mi - Do",
"Mi - Do - Sol",
"La - Sol - Mi"
]
},

{
notas:[262,294,330],
correcta:"Do - Re - Mi",
opciones:[
"Do - Re - Mi",
"Mi - Re - Do",
"Do - Mi - Sol",
"Sol - La - Si"
]
},

{
notas:[440,494,523],
correcta:"La - Si - Do",
opciones:[
"La - Si - Do",
"Do - Si - La",
"Mi - Fa - Sol",
"Re - Mi - Fa"
]
},

{
notas:[330,392,440],
correcta:"Mi - Sol - La",
opciones:[
"Mi - Sol - La",
"La - Sol - Mi",
"Do - Re - Mi",
"Fa - Sol - La"
]
}

];

let actual = 0;
let puntaje = 0;

const playBtn =
document.getElementById("playBtn");

function reproducirNota(freq,inicio){

const osc =
audioCtx.createOscillator();

const gain =
audioCtx.createGain();

osc.frequency.value = freq;

osc.type = "sine";

osc.connect(gain);

gain.connect(audioCtx.destination);

osc.start(audioCtx.currentTime + inicio);

osc.stop(audioCtx.currentTime + inicio + 0.5);

}

function reproducirSecuencia(){

let notas =
preguntas[actual].notas;

notas.forEach((nota,i)=>{

reproducirNota(nota,i*0.7);

});

}

playBtn.onclick =
reproducirSecuencia;

function mostrarOpciones(){

let cont =
document.getElementById("opciones");

cont.innerHTML="";

preguntas[actual]
.opciones
.forEach(op=>{

let btn =
document.createElement("button");

btn.textContent = op;

btn.onclick = ()=> validar(op);

cont.appendChild(btn);

});

}

function validar(respuesta){

if(
respuesta ===
preguntas[actual].correcta
){

puntaje += 20;

}

actual++;

if(actual < preguntas.length){

document.getElementById(
"contador"
).textContent =
`Pregunta ${actual+1} de ${preguntas.length}`;

mostrarOpciones();

}else{

mostrarResultado();

}

}

function mostrarResultado(){

let nivel="";

if(puntaje >= 80)
nivel="Muy Alto";

else if(puntaje >=60)
nivel="Alto";

else if(puntaje >=40)
nivel="Moderado";

else
nivel="Bajo";

document.querySelector(".card")
.style.display="none";

document.getElementById(
"resultado"
).innerHTML=`

<div class="final">

<h2>Resultado Final</h2>

<h3>${puntaje}/100</h3>

<p>
Nivel de Inteligencia Musical:
<b>${nivel}</b>
</p>

<p>
La evaluación analizó tu capacidad
para reconocer secuencias auditivas,
memorizar patrones sonoros y distinguir
notas musicales.
</p>

<button onclick="location.reload()">
Repetir
</button>

</div>
`;

}

mostrarOpciones();