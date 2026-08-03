let n;

function crearMatrices(){

    n = parseInt(document.getElementById("tamano").value);

    let matrizA = "<h2>Matriz A</h2>";
    matrizA += "<table>";

    let matrizB = "<h2>Matriz B</h2>";
    matrizB += "<table>";

    for(let i = 0; i < n; i++){

        matrizA += "<tr>";
        matrizB += "<tr>";

        for(let j = 0; j < n; j++){

            matrizA += `
                <td>
                    <input type="number" id="a${i}${j}">
                </td>
            `;

            matrizB += `
                <td>
                    <input type="number" id="b${i}${j}">
                </td>
            `;
        }

        matrizA += "</tr>";
        matrizB += "</tr>";
    }

    matrizA += "</table>";
    matrizB += "</table>";

    document.getElementById("matrizA").innerHTML = matrizA;

    document.getElementById("matrizB").innerHTML = matrizB;
}

function sumarMatrices(){

    let resultado = "<h2>Matriz Resultado</h2>";

    resultado += "<table>";

    for(let i = 0; i < n; i++){

        resultado += "<tr>";

        for(let j = 0; j < n; j++){

            let valorA = parseInt(
                document.getElementById(`a${i}${j}`).value
            ) || 0;

            let valorB = parseInt(
                document.getElementById(`b${i}${j}`).value
            ) || 0;

            let suma = valorA + valorB;

            resultado += `
                <td>${suma}</td>
            `;
        }

        resultado += "</tr>";
    }

    resultado += "</table>";

    document.getElementById("resultado").innerHTML = resultado;
}