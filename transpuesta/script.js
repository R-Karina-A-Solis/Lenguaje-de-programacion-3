function crearMatriz(){

    let f = filas.value;
    let c = columnas.value;

    matrizInputs.innerHTML = "";

    for(let i = 0; i < f; i++){

        let fila = "<div class='fila'>";

        for(let j = 0; j < c; j++){

            fila += `<input type="number" id="d${i}${j}">`;
        }

        fila += "</div>";

        matrizInputs.innerHTML += fila;
    }
}

function mostrarMatrices(){

    let f = filas.value;
    let c = columnas.value;

    let matriz = [];
    let salida = "";
    let salidaT = "";

    // GUARDAR MATRIZ Y MOSTRAR ORIGINAL
    for(let i = 0; i < f; i++){

        matriz[i] = [];

        salida += "<div class='filaResultado'>";

        for(let j = 0; j < c; j++){

            matriz[i][j] = parseInt(document.getElementById(`d${i}${j}`).value);

            salida += `<div class='celda'>${matriz[i][j]}</div>`;
        }

        salida += "</div>";
    }

    // MOSTRAR TRANSPUESTA
    for(let j = 0; j < c; j++){

        salidaT += "<div class='filaResultado'>";

        for(let i = 0; i < f; i++){

            salidaT += `<div class='celda'>${matriz[i][j]}</div>`;
        }

        salidaT += "</div>";
    }

    resultado.innerHTML = salida;
    transpuesta.innerHTML = salidaT;
}