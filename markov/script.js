function crearMatriz() {

    const n = parseInt(document.getElementById("numEstados").value);

    let html = "<h3>Matriz de Transición</h3><table>";

    html += "<tr><th></th>";

    for (let j = 0; j < n; j++) {
        html += `<th>E${j + 1}</th>`;
    }

    html += "</tr>";

    for (let i = 0; i < n; i++) {

        html += `<tr><th>E${i + 1}</th>`;

        for (let j = 0; j < n; j++) {

            html += `
            <td>
                <input type="number" step="0.01" min="0" max="1"
                value="${(1 / n).toFixed(2)}"
                id="p${i}_${j}">
            </td>`;
        }

        html += "</tr>";
    }

    html += "</table>";

    document.getElementById("matrizContainer").innerHTML = html;
}

crearMatriz();

function multiplicar(vector, matriz) {

    const n = vector.length;
    let resultado = Array(n).fill(0);

    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            resultado[j] += vector[i] * matriz[i][j];
        }
    }

    return resultado;
}

function diferencia(v1, v2) {
    let maxDif = 0;

    for (let i = 0; i < v1.length; i++) {
        let dif = Math.abs(v1[i] - v2[i]);
        if (dif > maxDif) maxDif = dif;
    }

    return maxDif;
}

function simular() {

    const n = parseInt(document.getElementById("numEstados").value);
    const periodos = parseInt(document.getElementById("periodos").value);
    const unidad = document.getElementById("unidadTiempo").value;

    let matriz = [];

    // Validación de matriz
    for (let i = 0; i < n; i++) {

        let fila = [];
        let suma = 0;

        for (let j = 0; j < n; j++) {

            let valor = parseFloat(document.getElementById(`p${i}_${j}`).value);

            fila.push(valor);
            suma += valor;
        }

        if (Math.abs(suma - 1) > 0.01) {
            alert(`La fila ${i + 1} debe sumar 1`);
            return;
        }

        matriz.push(fila);
    }

    // Estado inicial
    let estadoInicial = parseInt(document.getElementById("estadoInicial").value) - 1;

    if (estadoInicial < 0 || estadoInicial >= n) {
        alert("Estado inicial inválido");
        return;
    }

    let vector = Array(n).fill(0);
    vector[estadoInicial] = 1;

    let estabilizado = false;
    let periodoEstable = 0;
    let distribucionEstable = [];

    let html = `
    <h3>Resultados</h3>
    <p><b>Estado inicial:</b> E${estadoInicial + 1}</p>

    <table>
        <tr>
            <th>${unidad}</th>
            <th>Distribución</th>
        </tr>
    `;

    // Período 0
    html += `
        <tr>
            <td>0</td>
            <td>${vector.map(x => x.toFixed(4)).join(" | ")}</td>
        </tr>
    `;

    // Simulación
    for (let t = 1; t <= periodos; t++) {

        let anterior = [...vector];
        vector = multiplicar(vector, matriz);

        html += `
            <tr>
                <td>${t}</td>
                <td>${vector.map(x => x.toFixed(4)).join(" | ")}</td>
            </tr>
        `;

        // Detección de estabilización
        if (!estabilizado) {
            if (diferencia(anterior, vector) < 0.0001) {
                estabilizado = true;
                periodoEstable = t;
                distribucionEstable = [...vector];
            }
        }
    }

    html += "</table>";

    // Resultado de estabilización
    if (estabilizado) {

        html += `
        <h3>Estado Estable</h3>
        <p>Se estabilizó en el período ${periodoEstable} (${unidad})</p>
        <p>
        ${distribucionEstable.map((x, i) =>
            `E${i + 1}: ${x.toFixed(4)}`
        ).join("<br>")}
        </p>
        `;

    } else {

        html += `
        <h3>No se alcanzó estabilización</h3>
        <p>Intenta aumentar el número de períodos.</p>
        `;
    }

    document.getElementById("resultado").innerHTML = html;
}