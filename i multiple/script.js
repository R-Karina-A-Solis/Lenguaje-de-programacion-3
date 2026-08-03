function evaluar() {

    let total =
        parseInt(document.getElementById("q1").value) +
        parseInt(document.getElementById("q2").value) +
        parseInt(document.getElementById("q3").value) +
        parseInt(document.getElementById("q4").value);

    let resultado = document.getElementById("resultado");

    if(total >= 17){
        resultado.className = "excelente";
        resultado.innerHTML =
        "🌟 Nivel Alto de Inteligencia Lingüístico-Verbal.";
    }
    else if(total >= 10){
        resultado.className = "media";




        
        resultado.innerHTML =
        "📚 Nivel Medio. Puedes fortalecer tus habilidades leyendo y escribiendo más.";
    }
    else{
        resultado.className = "baja";
        resultado.innerHTML =
        "✍️ Nivel Básico. Se recomienda practicar lectura, redacción y expresión oral.";
    }
}

function analizarTexto(){

    let texto = document.getElementById("texto").value.trim();

    let palabras = texto.split(/\s+/).filter(p => p !== "").length;

    let caracteres = texto.length;

    let analisis = document.getElementById("analisis");

    if(texto === ""){
        analisis.className = "baja";
        analisis.innerHTML =
        "Ingrese un texto para analizar.";
        return;
    }

    let mensaje = "";

    if(palabras >= 50){
        mensaje = "Excelente desarrollo de expresión escrita.";
        analisis.className = "excelente";
    }
    else if(palabras >= 20){
        mensaje = "Buen nivel de redacción. Sigue practicando.";
        analisis.className = "media";
    }
    else{
        mensaje = "Escribe textos más extensos para desarrollar mejor esta inteligencia.";
        analisis.className = "baja";
    }

    analisis.innerHTML = `
        <h3>Resultado del análisis</h3>
        <p>Palabras: ${palabras}</p>
        <p>Caracteres: ${caracteres}</p>
        <p>${mensaje}</p>
    `;
}