function crearMatriz() {

    let filas = parseInt(document.getElementById("filas").value);
    let columnas = parseInt(document.getElementById("columnas").value);

    let contenedor = document.getElementById("matrizInputs");

    contenedor.innerHTML = "";

    for (let i = 0; i < filas; i++) {

        let fila = document.createElement("div");
        fila.className = "fila";

        for (let j = 0; j < columnas; j++) {

            let input = document.createElement("input");

            input.type = "number";
            input.id = "dato-" + i + "-" + j;

            fila.appendChild(input);
        }

        contenedor.appendChild(fila);
    }
}

function leerMatriz() {

    let filas = parseInt(document.getElementById("filas").value);
    let columnas = parseInt(document.getElementById("columnas").value);

    let matriz = [];

    for (let i = 0; i < filas; i++) {

        matriz[i] = [];

        for (let j = 0; j < columnas; j++) {

            let valor = parseInt(
                document.getElementById("dato-" + i + "-" + j).value
            );

            matriz[i][j] = valor;
        }
    }

    // Calcular suma de filas
    let sumaFilas = [];
    for (let i = 0; i < filas; i++) {
        let suma = 0;
        for (let j = 0; j < columnas; j++) {
            suma += matriz[i][j];
        }
        sumaFilas[i] = suma;
    }

    // Calcular suma de columnas
    let sumaColumnas = [];
    for (let j = 0; j < columnas; j++) {
        let suma = 0;
        for (let i = 0; i < filas; i++) {
            suma += matriz[i][j];
        }
        sumaColumnas[j] = suma;
    }

    let salida = "<table border='1' cellpadding='5'>";

    // Mostrar matriz con suma de filas
    for (let i = 0; i < filas; i++) {
        salida += "<tr>";
        for (let j = 0; j < columnas; j++) {
            salida += "<td>" + matriz[i][j] + "</td>";
        }
        salida += "<td><strong>" + sumaFilas[i] + "</strong></td>";
        salida += "</tr>";
    }

    // Mostrar suma de columnas
    salida += "<tr>";
    for (let j = 0; j < columnas; j++) {
        salida += "<td><strong>" + sumaColumnas[j] + "</strong></td>";
    }
    salida += "<td><strong>Total</strong></td>";
    salida += "</tr>";

    salida += "</table>";

    document.getElementById("resultado").innerHTML = salida;
}