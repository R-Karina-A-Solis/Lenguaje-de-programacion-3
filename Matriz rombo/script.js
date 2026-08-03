function generarRombo() {

    let n = parseInt(document.getElementById("tamano").value);

    // Validar que sea impar
    if (n % 2 === 0) {
        alert("Ingrese un número impar.");
        return;
    }

    let resultado = "<table>";

    let centro = Math.floor(n / 2);

    for (let i = 0; i < n; i++) {

        resultado += "<tr>";

        for (let j = 0; j < n; j++) {

            // Distancia Manhattan
            let distancia = Math.abs(i - centro) + Math.abs(j - centro);

            if (distancia <= centro) {
                resultado += `<td class="rombo">1</td>`;
            } else {
                resultado += `<td class="vacio"></td>`;
            }
        }

        resultado += "</tr>";
    }

    resultado += "</table>";

    document.getElementById("resultado").innerHTML = resultado;
}