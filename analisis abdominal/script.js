function evaluar() {

    let peso = parseFloat(document.getElementById("peso").value);
    let altura = parseFloat(document.getElementById("altura").value);
    let cintura = parseFloat(document.getElementById("cintura").value);
    let resultado = document.getElementById("resultado");

    // 🔴 Validación
    if (isNaN(peso) || isNaN(altura) || isNaN(cintura) || altura <= 0) {
        resultado.innerHTML = "❌ Ingresa valores válidos";
        resultado.style.backgroundColor = "#e74c3c";
        resultado.style.color = "white";
        return;
    }

    // 🧮 IMC
    let imc = peso / (altura * altura);

    let estadoIMC = "";

    if (imc < 18.5) estadoIMC = "Bajo peso";
    else if (imc < 25) estadoIMC = "Normal";
    else if (imc < 30) estadoIMC = "Sobrepeso";
    else estadoIMC = "Obesidad";

    // 📏 Relación cintura/altura
    let alturaCm = altura * 100;
    let ratio = cintura / alturaCm;

    // ❤️ Riesgo cardiovascular (IMPORTANTE)
    let riesgo = "";

    if (ratio < 0.5) {
        riesgo = "🟢 Bajo riesgo cardiovascular";
        resultado.style.backgroundColor = "#2ecc71";
    } 
    else if (ratio < 0.6) {
        riesgo = "🟠 Riesgo cardiovascular moderado";
        resultado.style.backgroundColor = "#f39c12";
    } 
    else {
        riesgo = "🔴 Alto riesgo cardiovascular";
        resultado.style.backgroundColor = "#e74c3c";
    }

    resultado.style.color = "white";

    // 📊 Resultado final
    resultado.innerHTML = `
        📊 IMC: ${imc.toFixed(2)} (${estadoIMC}) <br>
        📏 Relación cintura/altura: ${ratio.toFixed(2)} <br>
        ❤️ ${riesgo}
    `;
}