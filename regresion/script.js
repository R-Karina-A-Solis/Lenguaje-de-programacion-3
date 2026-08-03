let n;

let chart;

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

                <input
                    type="number"
                    id="x${i}"
                    step="0.01"
                >

            </td>

            <td>

                <input
                    type="number"
                    id="y${i}"
                    step="0.01"
                >

            </td>

        </tr>

        `;
    }

    html += "</table>";

    document.getElementById("tabla").innerHTML =
        html;
}

function calcularRegresion(){

    let sumX = 0;
    let sumY = 0;
    let sumX2 = 0;
    let sumXY = 0;

    let datosX = [];
    let datosY = [];

    for(let i = 0; i < n; i++){

        let x = parseFloat(
            document.getElementById(`x${i}`).value
        ) || 0;

        let y = parseFloat(
            document.getElementById(`y${i}`).value
        ) || 0;

        datosX.push(x);

        datosY.push(y);

        sumX += x;

        sumY += y;

        sumX2 += x * x;

        sumXY += x * y;
    }

    // PROMEDIOS
    let promedioX = sumX / n;

    let promedioY = sumY / n;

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

    // BETAS
    let beta0 =

        (I[0][0] * B[0][0]) +

        (I[0][1] * B[1][0]);

    let beta1 =

        (I[1][0] * B[0][0]) +

        (I[1][1] * B[1][0]);

    // TABLA DE ERRORES
    let tablaErrores = `

    <h2>Errores (Residuos)</h2>

    <table>

        <tr>

            <th>X</th>

            <th>Y Real</th>

            <th>Ŷ Estimado</th>

            <th>Error e</th>

        </tr>

    `;

    for(let i = 0; i < n; i++){

        let yEstimado =

            beta0 + (beta1 * datosX[i]);

        let error =

            datosY[i] - yEstimado;

        tablaErrores += `

        <tr>

            <td>${datosX[i]}</td>

            <td>${datosY[i]}</td>

            <td>${yEstimado.toFixed(2)}</td>

            <td>${error.toFixed(2)}</td>

        </tr>

        `;
    }

    tablaErrores += "</table>";

    let html = `

    <h2>Resultados</h2>

    <p><b>ΣX:</b> ${sumX.toFixed(2)}</p>

    <p><b>ΣY:</b> ${sumY.toFixed(2)}</p>

    <p><b>ΣX²:</b> ${sumX2.toFixed(2)}</p>

    <p><b>ΣXY:</b> ${sumXY.toFixed(2)}</p>

    <hr>

    <h2>Resumen Estadístico</h2>

    <p><b>Promedio X:</b>
    ${promedioX.toFixed(2)}</p>

    <p><b>Promedio Y:</b>
    ${promedioY.toFixed(2)}</p>

    <p><b>Total de Datos:</b>
    ${n}</p>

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

    <p><b>β₀:</b>
    ${beta0.toFixed(2)}</p>

    <p><b>β₁:</b>
    ${beta1.toFixed(2)}</p>

    <h3>

        Y = ${beta0.toFixed(2)}
        + ${beta1.toFixed(2)}X + e

    </h3>

    <hr>

    ${tablaErrores}

    <hr>

    <h2>Simulador de Predicción</h2>

    <label>

        Nuevo valor X:

    </label>

    <input
        type="number"
        id="nuevoX"
        step="0.01"
    >

    <button onclick="predecir(${beta0}, ${beta1})">

        Predecir

    </button>

    <div id="prediccion"></div>

    `;

    document.getElementById("resultado").innerHTML =
        html;

    crearGrafico(
        datosX,
        datosY,
        beta0,
        beta1
    );
}

function predecir(beta0, beta1){

    let x = parseFloat(

        document.getElementById("nuevoX").value

    );

    let y = beta0 + (beta1 * x);

    document.getElementById("prediccion").innerHTML =

    `

    <h3>

        Para X = ${x}

    </h3>

    <h2>

        Y estimado = ${y.toFixed(2)}

    </h2>

    `;
}

function crearGrafico(

    datosX,
    datosY,
    beta0,
    beta1

){

    let puntos = [];

    for(let i = 0; i < datosX.length; i++){

        puntos.push({

            x: datosX[i],

            y: datosY[i]

        });
    }

    let linea = [];

    for(

        let x = 0;

        x <= Math.max(...datosX) + 2;

        x++

    ){

        linea.push({

            x: x,

            y: beta0 + (beta1 * x)

        });
    }

    if(chart){

        chart.destroy();
    }

    let ctx =

        document.getElementById("grafico");

    chart = new Chart(ctx, {

        type: "scatter",

        data: {

            datasets: [

                {

                    label: "Datos Reales",

                    data: puntos

                },

                {

                    label: "Recta de Regresión",

                    data: linea,

                    type: "line"

                }

            ]
        }
    });
}