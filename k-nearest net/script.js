const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const SIZE = 500;
const RANGE = 10;

let base = null;   // tu ubicación
let puntos = [];   // otros puntos

// transformar coordenadas
function t(x, y) {
    return {
        x: (x + RANGE) * (SIZE / (2 * RANGE)),
        y: (RANGE - y) * (SIZE / (2 * RANGE))
    };
}

// dibujar punto
function draw(x, y, color, r = 6) {
    let p = t(x, y);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

// render
function render() {

    ctx.clearRect(0, 0, SIZE, SIZE);

    // base
    if (base) draw(base.x, base.y, "green", 8);

    // puntos
    for (let p of puntos) {
        draw(p.x, p.y, "gray");
    }
}

// distancia
function dist(a, b) {
    return Math.sqrt((a.x-b.x)**2 + (a.y-b.y)**2);
}

// click en canvas
canvas.addEventListener("click", function(e) {

    let rect = canvas.getBoundingClientRect();

    let x = ((e.clientX - rect.left) / SIZE) * (2*RANGE) - RANGE;
    let y = RANGE - ((e.clientY - rect.top) / SIZE) * (2*RANGE);

    if (!base) {
        base = {x, y};
    } else {
        puntos.push({x, y});
    }

    clasificar();
});

// KNN agrupación
function clasificar() {

    render();

    if (!base || puntos.length === 0) return;

    let k = parseInt(document.getElementById("k").value);

    if (k > puntos.length) k = puntos.length;

    let ordenados = puntos.map(p => ({
        p,
        d: dist(base, p)
    })).sort((a,b) => a.d - b.d);

    let vecinos = ordenados.slice(0, k);

    // resaltar vecinos
    for (let v of vecinos) {
        draw(v.p.x, v.p.y, "red", 8);
    }

    // resultado: centro de gravedad (agrupamiento)
    let cx = 0, cy = 0;

    for (let v of vecinos) {
        cx += v.p.x;
        cy += v.p.y;
    }

    cx /= k;
    cy /= k;

    draw(cx, cy, "blue", 8);

    document.getElementById("salida").innerHTML =
        `<h3>${k} vecinos más cercanos seleccionados</h3>
         <p>Punto medio del grupo (centro): (${cx.toFixed(2)}, ${cy.toFixed(2)})</p>`;
}

// reset
function reset() {
    base = null;
    puntos = [];
    ctx.clearRect(0,0,SIZE,SIZE);
    document.getElementById("salida").innerHTML = "";
}