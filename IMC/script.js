function calcularIMC() {
    let peso = parseFloat(document.getElementById("peso").value);
    let altura = parseFloat(document.getElementById("altura").value);
    let resultadoIMC = document.getElementById("resultadoIMC");

    if (isNaN(peso) || isNaN(altura) || peso <= 0 || altura <= 0) {
        resultadoIMC.innerHTML = "❌ Ingresa valores válidos";
        resultadoIMC.style.backgroundColor = "#f44336";
        resultadoIMC.style.color = "white";
        return;
    }

    let imc = peso / (altura * altura);
    let categoria = "";

    // 🔹 CATEGORÍAS DE IMC
    if (imc < 18.5) {
        categoria = "Bajo peso";
        resultadoIMC.style.backgroundColor = "#FF9800";

    } else if (imc <= 24.9) {
        categoria = "Peso normal";
        resultadoIMC.style.backgroundColor = "#4CAF50";

    } else if (imc <= 29.9) {
        categoria = "Sobrepeso";
        resultadoIMC.style.backgroundColor = "#f44336";
        
    } else if (imc <= 34.9) {
        categoria = "Obesidad grado 1";
        resultadoIMC.style.backgroundColor = "#d32f2f";
        
    } else if (imc <= 39.9) {
        categoria = "Obesidad grado 2";
        resultadoIMC.style.backgroundColor = "#b71c1c";

    } else {
        categoria = "Obesidad grado 3";
        resultadoIMC.style.backgroundColor = "#880e4f";
    }

    resultadoIMC.style.color = "white";
    resultadoIMC.innerHTML = `📊 Tu IMC es: ${imc.toFixed(2)} <br> 📌 Categoría: ${categoria}`;
}
