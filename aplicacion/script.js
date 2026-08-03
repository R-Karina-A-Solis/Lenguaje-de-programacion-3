function calcularConsumo() {
    // Obtenemos los valores
    const watts = parseFloat(document.getElementById("watts").value);
    const horas = parseFloat(document.getElementById("horas").value);
    const resultadoDiv = document.getElementById("resultado");

    // Aplicamos la fórmula de tu cuaderno
    const kwh = (watts * horas) / 1000;

    // Lógica IF / ELSE según tus instrucciones
    let mensaje = "";

    if (kwh <= 1) {
        mensaje = "El consumo es EFICIENTE.";
    } else if (kwh > 1 && kwh <= 3) {
        mensaje = "El consumo es MODERADO.";
    } else {
        mensaje = "El consumo es EXCESIVO.";
    }

    resultadoDiv.innerText = `Consumo: ${kwh.toFixed(2)} kWh. ${mensaje}`;
}