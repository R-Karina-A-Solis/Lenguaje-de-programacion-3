let n = 25;

function crearTabla(){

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

    let beta1 = (
        (n * sumXY) - (sumX * sumY)
    ) / (
        (n * sumX2) - (sumX * sumX)
    );

    let beta0 = (
        sumY - (beta1 * sumX)
    ) / n;

    let html = `

    <h2>Resultados</h2>

    <p><b>ΣX:</b> ${sumX.toFixed(2)}</p>

    <p><b>ΣY:</b> ${sumY.toFixed(2)}</p>

    <p><b>ΣX²:</b> ${sumX2.toFixed(2)}</p>

    <p><b>ΣXY:</b> ${sumXY.toFixed(2)}</p>

    <hr>

    <p><b>β₀:</b> ${beta0.toFixed(2)}</p>

    <p><b>β₁:</b> ${beta1.toFixed(2)}</p>

    <h3>
        Y = ${beta0.toFixed(2)} + ${beta1.toFixed(2)}X
    </h3>

    `;

    document.getElementById("resultado").innerHTML = html;
}