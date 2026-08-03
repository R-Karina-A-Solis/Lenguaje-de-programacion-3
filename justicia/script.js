function calcularImpuesto() {
    const sueldo = parseFloat(document.getElementById("sueldo").value);
    const resultadoDiv = document.getElementById("resultado");
    
    let tasa = 0;
    let tramo = "";
    let aporte = 0;

    // Lógica tributaria
    if (sueldo < 1000) {
        tasa = 0;
        tramo = "Exento";
        aporte = 0;
    } else if (sueldo > 1000 && sueldo <= 2500) {
        tasa = 0.10; // 10%
        tramo = "Tramo Bajo";
        aporte = sueldo * tasa;
    } else if (sueldo > 2500 && sueldo <= 5000) {
        tasa = 0.20; // 20%
        tramo = "Tramo Medio";
        aporte = sueldo * tasa;
    } else {
        tasa = 0.35; // 35%
        tramo = "Tramo Alto";
        aporte = sueldo * tasa;
    }

    // Mostrar resultados
    if (tasa === 0) {
        resultadoDiv.innerHTML = `<strong>Categoría:</strong> ${tramo}<br>Tu ingreso está exento de impuestos.`;
    } else {
        resultadoDiv.innerHTML = `
            <strong>Categoría:</strong> ${tramo} (${tasa * 100}%)<br>
            <strong>Aporte correspondiente:</strong> $${aporte.toFixed(2)}
        `;
    }
}