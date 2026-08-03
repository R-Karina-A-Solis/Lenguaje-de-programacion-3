let n, m, p;

function crearMatrices(){

    n = parseInt(document.getElementById("n").value);
    m = parseInt(document.getElementById("m").value);
    p = parseInt(document.getElementById("p").value);

    // MATRIZ A (n x m)
    let matrizA = "<h2>Matriz A</h2><table>";

    for(let i = 0; i < n; i++){
        matrizA += "<tr>";

        for(let j = 0; j < m; j++){
            matrizA += `<td><input type="number" id="a${i}${j}"></td>`;
        }

        matrizA += "</tr>";
    }

    matrizA += "</table>";

    // MATRIZ B (m x p)
    let matrizB = "<h2>Matriz B</h2><table>";

    for(let i = 0; i < m; i++){
        matrizB += "<tr>";

        for(let j = 0; j < p; j++){
            matrizB += `<td><input type="number" id="b${i}${j}"></td>`;
        }

        matrizB += "</tr>";
    }

    matrizB += "</table>";

    document.getElementById("matrizA").innerHTML = matrizA;
    document.getElementById("matrizB").innerHTML = matrizB;
}

function multiplicarMatrices(){

    let resultado = "<h2>Matriz Resultado</h2><table>";

    for(let i = 0; i < n; i++){
        resultado += "<tr>";

        for(let j = 0; j < p; j++){

            let suma = 0;

            for(let k = 0; k < m; k++){

                let a = parseInt(document.getElementById(`a${i}${k}`).value) || 0;
                let b = parseInt(document.getElementById(`b${k}${j}`).value) || 0;

                suma += a * b;
            }

            resultado += `<td>${suma}</td>`;
        }

        resultado += "</tr>";
    }

    resultado += "</table>";

    document.getElementById("resultado").innerHTML = resultado;
}