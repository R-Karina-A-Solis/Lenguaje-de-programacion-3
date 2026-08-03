const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const iniciarBtn = document.getElementById("iniciarBtn");
const pasoBtn = document.getElementById("pasoBtn");
const reiniciarBtn = document.getElementById("reiniciarBtn");

const numPuntosSpan = document.getElementById("numPuntos");
const iteracionSpan = document.getElementById("iteracion");

let puntos = [];
let centroides = [];
let colores = [];

let k = 3;
let iteracion = 0;
let iniciado = false;

const paleta = [
    "#e74c3c",
    "#3498db",
    "#2ecc71",
    "#f39c12",
    "#9b59b6",
    "#1abc9c",
    "#d35400",
    "#34495e",
    "#e84393",
    "#16a085"
];

canvas.addEventListener("click", (e) => {

    if(iniciado) return;

    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    puntos.push({
        x,
        y,
        cluster: -1
    });

    actualizarInfo();
    dibujar();
});

function actualizarInfo(){
    numPuntosSpan.textContent = puntos.length;
    iteracionSpan.textContent = iteracion;
}

function dibujar(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    puntos.forEach(p => {

        ctx.beginPath();
        ctx.arc(p.x,p.y,6,0,Math.PI*2);

        if(p.cluster >= 0){
            ctx.fillStyle = colores[p.cluster];
        }else{
            ctx.fillStyle = "#000";
        }

        ctx.fill();
    });

    centroides.forEach((c,i)=>{

        ctx.beginPath();
        ctx.fillStyle = colores[i];
        ctx.rect(c.x-10,c.y-10,20,20);
        ctx.fill();

        ctx.strokeStyle="#000";
        ctx.strokeRect(c.x-10,c.y-10,20,20);
    });
}

function distancia(a,b){
    return Math.sqrt(
        (a.x-b.x)**2 +
        (a.y-b.y)**2
    );
}

function inicializarCentroides(){

    centroides = [];
    colores = [];

    for(let i=0;i<k;i++){

        const puntoAleatorio =
            puntos[Math.floor(Math.random()*puntos.length)];

        centroides.push({
            x: puntoAleatorio.x,
            y: puntoAleatorio.y
        });

        colores.push(paleta[i]);
    }
}

function asignarClusters(){

    puntos.forEach(p=>{

        let mejorCluster = 0;
        let menorDistancia = Infinity;

        centroides.forEach((c,index)=>{

            const d = distancia(p,c);

            if(d < menorDistancia){
                menorDistancia = d;
                mejorCluster = index;
            }
        });

        p.cluster = mejorCluster;
    });
}

function recalcularCentroides(){

    for(let i=0;i<k;i++){

        const grupo =
            puntos.filter(p=>p.cluster===i);

        if(grupo.length===0) continue;

        let sumaX = 0;
        let sumaY = 0;

        grupo.forEach(p=>{
            sumaX += p.x;
            sumaY += p.y;
        });

        centroides[i].x = sumaX / grupo.length;
        centroides[i].y = sumaY / grupo.length;
    }
}

iniciarBtn.addEventListener("click",()=>{

    if(puntos.length < 2){
        alert("Agrega más puntos.");
        return;
    }

    k = parseInt(
        document.getElementById("kInput").value
    );

    if(k > puntos.length){
        alert("K no puede ser mayor que la cantidad de puntos.");
        return;
    }

    inicializarCentroides();

    iteracion = 0;
    iniciado = true;

    dibujar();
    actualizarInfo();
});

pasoBtn.addEventListener("click",()=>{

    if(!iniciado) return;

    asignarClusters();
    recalcularCentroides();

    iteracion++;

    actualizarInfo();
    dibujar();
});

reiniciarBtn.addEventListener("click",()=>{

    puntos = [];
    centroides = [];
    colores = [];

    iteracion = 0;
    iniciado = false;

    actualizarInfo();
    dibujar();
});

dibujar();