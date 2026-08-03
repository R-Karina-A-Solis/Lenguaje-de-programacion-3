function calcularArboles() {
    let kwh = parseFloat(document.getElementById("kwh").value);
    let resultado = document.getElementById("resultado");

    // Validación
    if (isNaN(kwh) || kwh <= 0) {
        resultado.innerHTML = "❌ Ingresa un valor válido de kWh";
        resultado.style.backgroundColor = "#f44336";
        resultado.style.color = "white";
        return;
    }

    // 🌍 FACTORES
    const FACTOR_CO2 = 0.45;  // kg CO2 por kWh
    const ABSORCION_ARBOL = 1.67; // kg CO2 por árbol

    // 📊 CÁLCULOS
    let co2 = kwh * FACTOR_CO2;
    let arboles = co2 / ABSORCION_ARBOL;

    // 🎨 RESULTADO
    resultado.style.backgroundColor = "#2e7d32";
    resultado.style.color = "white";

    resultado.innerHTML = `
        🌍 Emisión de CO₂ al mes: <b>${co2.toFixed(2)} kg</b><br>
        🌳 Árboles necesarios: <b>${Math.ceil(arboles)}</b>
    `;
}