const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const escala = 40;
const origenX = 50;
const origenY = canvas.height - 50;

let p1 = { x: 180, y: 340 };
let p2 = { x: 520, y: 180 };

let puntoSeleccionado = null;

let w = 0;
let b = 0;

/* ==========================
   EVENTOS DEL MOUSE
========================== */

canvas.addEventListener("mousedown", (e) => {

    const rect = canvas.getBoundingClientRect();

    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (distancia(mx, my, p1.x, p1.y) < 15) {
        puntoSeleccionado = p1;
    }
    else if (distancia(mx, my, p2.x, p2.y) < 15) {
        puntoSeleccionado = p2;
    }

});

canvas.addEventListener("mousemove", (e) => {

    if (!puntoSeleccionado) return;

    const rect = canvas.getBoundingClientRect();

    puntoSeleccionado.x = e.clientX - rect.left;
    puntoSeleccionado.y = e.clientY - rect.top;

    actualizar();

});

window.addEventListener("mouseup", () => {
    puntoSeleccionado = null;
});

/* ==========================
   FUNCIONES AUXILIARES
========================== */

function distancia(x1, y1, x2, y2) {

    return Math.sqrt(
        (x1 - x2) ** 2 +
        (y1 - y2) ** 2
    );

}

function convertir(px, py) {

    return {
        x: (px - origenX) / escala,
        y: (origenY - py) / escala
    };

}

/* ==========================
   DIBUJAR CUADRÍCULA
========================== */

function dibujarCuadricula() {

    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += escala) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();

    }

    for (let y = 0; y <= canvas.height; y += escala) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();

    }

}

/* ==========================
   DIBUJAR EJES
========================== */

function dibujarEjes() {

    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(origenX, 0);
    ctx.lineTo(origenX, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, origenY);
    ctx.lineTo(canvas.width, origenY);
    ctx.stroke();

}

/* ==========================
   CALCULAR MODELO
========================== */

function calcularModelo() {

    const A = convertir(p1.x, p1.y);
    const B = convertir(p2.x, p2.y);

    if (Math.abs(B.x - A.x) < 0.0001) return;

    w = (B.y - A.y) / (B.x - A.x);

    b = A.y - (w * A.x);

    const mediaX = (A.x + B.x) / 2;
    const mediaY = (A.y + B.y) / 2;

    const varX =
        (
            Math.pow(A.x - mediaX, 2) +
            Math.pow(B.x - mediaX, 2)
        ) / 2;

    const varY =
        (
            Math.pow(A.y - mediaY, 2) +
            Math.pow(B.y - mediaY, 2)
        ) / 2;

    document.getElementById("peso").textContent =
        w.toFixed(4);

    document.getElementById("bias").textContent =
        b.toFixed(4);

    document.getElementById("pendiente").textContent =
        w.toFixed(4);

    document.getElementById("mediaX").textContent =
        mediaX.toFixed(2);

    document.getElementById("mediaY").textContent =
        mediaY.toFixed(2);

    document.getElementById("varX").textContent =
        varX.toFixed(2);

    document.getElementById("varY").textContent =
        varY.toFixed(2);

    document.getElementById("ecuacion").textContent =
        `y = ${w.toFixed(4)}x + ${b.toFixed(4)}`;

    let tendencia = "→ Constante";

    if (w > 0) {
        tendencia = "↗ Creciente";
    } else if (w < 0) {
        tendencia = "↘ Decreciente";
    }

    document.getElementById("tendencia").textContent =
        tendencia;

}

/* ==========================
   DIBUJAR RECTA
========================== */

function dibujarRecta() {

    const x1 = 0;
    const y1 = w * x1 + b;

    const x2 = 20;
    const y2 = w * x2 + b;

    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
        origenX + x1 * escala,
        origenY - y1 * escala
    );

    ctx.lineTo(
        origenX + x2 * escala,
        origenY - y2 * escala
    );

    ctx.stroke();

    ctx.fillStyle = "#2563eb";
    ctx.font = "18px Arial";

    ctx.fillText(
        `y = ${w.toFixed(2)}x + ${b.toFixed(2)}`,
        250,
        30
    );

}

/* ==========================
   DIBUJAR PUNTOS
========================== */

function dibujarPunto(p, color, nombre) {

    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.arc(
        p.x,
        p.y,
        12,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();

    const coord = convertir(p.x, p.y);

    ctx.fillStyle = "#000";
    ctx.font = "14px Arial";

    ctx.fillText(
        `${nombre} (${coord.x.toFixed(1)}, ${coord.y.toFixed(1)})`,
        p.x + 15,
        p.y - 10
    );

}

/* ==========================
   PREDICCIÓN
========================== */

function predecir() {

    const x = Number(
        document.getElementById("entradaX").value
    );

    const y = w * x + b;

    document.getElementById("resultadoPred")
        .textContent =
        `Y = ${y.toFixed(4)}`;

}

/* ==========================
   ACTUALIZAR
========================== */

function actualizar() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    dibujarCuadricula();

    dibujarEjes();

    calcularModelo();

    dibujarRecta();

    dibujarPunto(
        p1,
        "red",
        "P1"
    );

    dibujarPunto(
        p2,
        "green",
        "P2"
    );

}

actualizar();