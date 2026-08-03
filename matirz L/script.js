function generarMatrices() {

    let n = parseInt(document.getElementById("filas").value);
    let m = parseInt(document.getElementById("columnas").value);

    if (isNaN(n) || isNaN(m) || n <= 0 || m <= 0) {

        alert("Ingrese valores válidos");
        return;
    }

    // =========================
    // MATRIZ ORIGINAL ALEATORIA
    // =========================

    let original = [];

    for (let i = 0; i < n; i++) {

        original[i] = [];

        for (let j = 0; j < m; j++) {

            // NÚMEROS ALEATORIOS
            original[i][j] = Math.floor(Math.random() * 100) + 1;
        }
    }

    mostrarMatriz(original, "original");

    // =========================
    // MATRIZ EN L
    // =========================

    let matrizL = [];

    for (let i = 0; i < n; i++) {

        matrizL[i] = [];

        for (let j = 0; j < m; j++) {

            // FORMA DE L
            if (j == 0 || i == n - 1) {

                matrizL[i][j] = original[i][j];
            }
            else {

                matrizL[i][j] = 0;
            }
        }
    }

    mostrarMatriz(matrizL, "matrizL");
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