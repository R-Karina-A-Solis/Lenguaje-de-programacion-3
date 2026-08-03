function generarMatrices() {

    let n = parseInt(document.getElementById("filas").value);
    let m = parseInt(document.getElementById("columnas").value);

    if (isNaN(n) || isNaN(m) || n <= 0 || m <= 0) {
        alert("Ingrese valores válidos");
        return;
    }

    // =========================
    // MATRIZ ORIGINAL
    // =========================

    let original = [];
    let contador = 1;

    for (let i = 0; i < n; i++) {

        original[i] = [];

        for (let j = 0; j < m; j++) {

            original[i][j] = contador;
            contador++;
        }
    }

    mostrarMatriz(original, "original");

    // =========================
    // MATRIZ CARACOL
    // =========================

    let caracol = [];

    for (let i = 0; i < n; i++) {
        caracol[i] = [];
    }

    let inicioFila = 0;
    let finFila = n - 1;

    let inicioColumna = 0;
    let finColumna = m - 1;

    let numero = 1;

    while (inicioFila <= finFila && inicioColumna <= finColumna) {

        // IZQUIERDA -> DERECHA
        for (let i = inicioColumna; i <= finColumna; i++) {
            caracol[inicioFila][i] = numero++;
        }

        inicioFila++;

        // ARRIBA -> ABAJO
        for (let i = inicioFila; i <= finFila; i++) {
            caracol[i][finColumna] = numero++;
        }

        finColumna--;

        // DERECHA -> IZQUIERDA
        if (inicioFila <= finFila) {

            for (let i = finColumna; i >= inicioColumna; i--) {
                caracol[finFila][i] = numero++;
            }

            finFila--;
        }

        // ABAJO -> ARRIBA
        if (inicioColumna <= finColumna) {

            for (let i = finFila; i >= inicioFila; i--) {
                caracol[i][inicioColumna] = numero++;
            }

            inicioColumna++;
        }
    }

    mostrarMatriz(caracol, "caracol");
}

function mostrarMatriz(matriz, id) {

    let contenedor = document.getElementById(id);

    let tabla = "<table>";

    for (let i = 0; i < matriz.length; i++) {

        tabla += "<tr>";

        for (let j = 0; j < matriz[i].length; j++) {

            tabla += `<td>${matriz[i][j]}</td>`;
        }

        tabla += "</tr>";
    }

    tabla += "</table>";

    contenedor.innerHTML = tabla;
}