function generarMatrices() {

    let n = parseInt(document.getElementById("n").value);

    let original = "<div>";
    original += "<h2>Matriz Original</h2>";
    original += "<table>";

    let triangular = "<div>";
    triangular += "<h2>Triangular Inferior Derecha</h2>";
    triangular += "<table>";

    let numero = 1;

    for (let i = 0; i < n; i++) {

        original += "<tr>";
        triangular += "<tr>";

        for (let j = 0; j < n; j++) {

            // MATRIZ ORIGINAL
            original += `<td class="original">${numero}</td>`;

            // TRIANGULAR INFERIOR DERECHA
            if (j >= n - i - 1) {

                // muestra el número original
                triangular += `<td class="triangular">${numero}</td>`;

            } else {

                triangular += `<td class="vacio"></td>`;
            }

            numero++;
        }

        original += "</tr>";
        triangular += "</tr>";
    }

    original += "</table></div>";
    triangular += "</table></div>";

    document.getElementById("resultado").innerHTML =
    `
    <div class="matrices">
        ${original}
        ${triangular}
    </div>
    `;
}