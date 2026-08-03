function calcularPromedio() {
    let eva1 = parseFloat(document.getElementById("eva1").value);
    let eva2 = parseFloat(document.getElementById("eva2").value);
    let eva3 = parseFloat(document.getElementById("eva3").value);

    // Verificar que los campos estén llenos
    if (isNaN(eva1) || isNaN(eva2) || isNaN(eva3)) {
        alert("Ingrese las tres notas.");
        return;
    }

    // Verificar rango de 0 a 20
    if (eva1 < 0 || eva1 > 20 ||
        eva2 < 0 || eva2 > 20 ||
        eva3 < 0 || eva3 > 20) {
        alert("Las notas deben estar entre 0 y 20.");
        return;
    }

    let promedio = (eva1 * 0.40) +
                   (eva2 * 0.40) +
                   (eva3 * 0.20);

    document.getElementById("resultado").textContent =
        "Promedio: " + promedio.toFixed(2);
}