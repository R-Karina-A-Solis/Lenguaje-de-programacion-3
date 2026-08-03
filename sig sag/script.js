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
    // MATRIZ ZIG ZAG
    // =========================

    let zigzag = [];
    let numero = 1;

    for (let i = 0; i < n; i++) {

        zigzag[i] = [];

        // FILA PAR → IZQUIERDA A DERECHA
        if (i % 2 == 0) {

            for (let j = 0; j < m; j++) {

                zigzag[i][j] = numero;
                numero++;
            }
        }

        // FILA IMPAR → DERECHA A IZQUIERDA
        else {

            for (let j = m - 1; j >= 0; j--) {

                zigzag[i][j] = numero;
                numero++;
            }
        }
    }

    mostrarMatriz(zigzag, "zigzag");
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