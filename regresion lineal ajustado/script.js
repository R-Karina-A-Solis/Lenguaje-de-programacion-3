let n;

function crearTabla(){

    n = parseInt(document.getElementById("n").value);

    let html = `

    <h2>Datos</h2>

    <table>

        <tr>
            <th>X</th>
            <th>Y</th>
        </tr>

    `;

    for(let i = 0; i < n; i++){

        html += `

        <tr>

            <td>
                <input type="number" id="x${i}" step="0.01">
            </td>

            <td>
                <input type="number" id="y${i}" step="0.01">
            </td>

        </tr>

        `;
    }

    html += "</table>";

    document.getElementById("tabla").innerHTML = html;
}

function calcularRegresion(){

    let sumX = 0;
    let sumY = 0;
    let sumX2 = 0;
    let sumXY = 0;

    for(let i = 0; i < n; i++){

        let x = parseFloat(document.getElementById(`x${i}`).value) || 0;

        let y = parseFloat(document.getElementById(`y${i}`).value) || 0;

        sumX += x;

        sumY += y;

        sumX2 += x * x;

        sumXY += x * y;
    }

    // MATRIZ NORMAL
    let A = [

        [n, sumX],

        [sumX, sumX2]

    ];

    // MATRIZ IDENTIDAD
    let I = [

        [1, 0],

        [0, 1]

    ];

    // GAUSS-JORDAN
    for(let i = 0; i < 2; i++){

        let diag = A[i][i];

        for(let j = 0; j < 2; j++){

            A[i][j] = A[i][j] / diag;

            I[i][j] = I[i][j] / diag;
        }

        for(let k = 0; k < 2; k++){

            if(k != i){

                let factor = A[k][i];

                for(let j = 0; j < 2; j++){

                    A[k][j] =
                        A[k][j] - factor * A[i][j];

                    I[k][j] =
                        I[k][j] - factor * I[i][j];
                }
            }
        }
    }

    // MATRIZ RESULTADO
    let B = [

        [sumY],

        [sumXY]

    ];

    // MULTIPLICACIÓN
    let beta0 =
        (I[0][0] * B[0][0]) +
        (I[0][1] * B[1][0]);

    let beta1 =
        (I[1][0] * B[0][0]) +
        (I[1][1] * B[1][0]);

    let html = `

    <h2>Resultados</h2>

    <p><b>ΣX:</b> ${sumX.toFixed(2)}</p>

    <p><b>ΣY:</b> ${sumY.toFixed(2)}</p>

    <p><b>ΣX²:</b> ${sumX2.toFixed(2)}</p>

    <p><b>ΣXY:</b> ${sumXY.toFixed(2)}</p>

    <hr>

    <h2>Matriz Normal</h2>

    <table>

        <tr>
            <td>${n}</td>
            <td>${sumX.toFixed(2)}</td>
        </tr>

        <tr>
            <td>${sumX.toFixed(2)}</td>
            <td>${sumX2.toFixed(2)}</td>
        </tr>

    </table>

    <h2>Matriz Inversa</h2>

    <table>

        <tr>
            <td>${I[0][0].toFixed(4)}</td>
            <td>${I[0][1].toFixed(4)}</td>
        </tr>

        <tr>
            <td>${I[1][0].toFixed(4)}</td>
            <td>${I[1][1].toFixed(4)}</td>
        </tr>

    </table>

    <hr>

    <p><b>β₀:</b> ${beta0.toFixed(2)}</p>

    <p><b>β₁:</b> ${beta1.toFixed(2)}</p>

    <h3>

        Y = ${beta0.toFixed(2)} + ${beta1.toFixed(2)}X

    </h3>

    `;

    document.getElementById("resultado").innerHTML = html;
}