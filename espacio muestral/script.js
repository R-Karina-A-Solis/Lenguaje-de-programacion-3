function calcularProbabilidad() {

    let sumaBuscada = parseInt(document.getElementById("suma").value);

    if (sumaBuscada < 2 || sumaBuscada > 12 || isNaN(sumaBuscada)) {
        alert("Ingrese una suma válida entre 2 y 12");
        return;
    }

    let tabla = document.getElementById("tabla");
    tabla.innerHTML = "";

    let favorables = 0;

    for (let i = 1; i <= 6; i++) {

        let fila = document.createElement("tr");

        for (let j = 1; j <= 6; j++) {

            let celda = document.createElement("td");
            celda.textContent = `(${i},${j})`;

            if (i + j === sumaBuscada) {
                celda.classList.add("resaltado");
                favorables++;
            }

            fila.appendChild(celda);
        }

        tabla.appendChild(fila);
    }

    let probabilidad = favorables / 36;

    document.getElementById("resultado").innerHTML =
        `
        Casos favorables: ${favorables}<br>
        Casos posibles: 36<br>
        Probabilidad: ${favorables}/36 = ${probabilidad.toFixed(4)}
        `;
}

calcularProbabilidad = calcularProbabilidad;