function clasificar() {
    let entrada = document.getElementById("inputBasura").value.toLowerCase().trim();
    let resultado = document.getElementById("resultado");

    const papel = [
        "papel", "carton", "caja", "revista", "periodico",
        "libro", "cuaderno", "hoja", "folleto", "sobre",
        "servilleta seca", "bolsa de papel"
    ];

    const vidrio = [
        "vidrio", "botella de vidrio", "frasco", "tarro",
        "vaso de vidrio", "copa", "botellon"
    ];

    const plastico = [
        "plastico", "botella plastica", "bolsa", "envase",
        "tupper", "empaque", "envoltura", "sachet",
        "botella", "tapas", "juguete plastico", "film"
    ];

    const organico = [
        "comida", "restos", "cascara", "fruta", "verdura",
        "pan", "carne", "pescado", "hueso", "hojas",
        "pasto", "residuo organico", "cafe", "te", "cascara de huevo", "restos de comida"
    ];

    function incluye(lista) {
        return lista.some(palabra => entrada.includes(palabra));
    }

    if (incluye(papel)) {
        resultado.innerHTML = "📦 Papel/Cartón → Contenedor AZUL";
        resultado.style.backgroundColor = "#2196F3";
        resultado.style.color = "white";

    } else if (incluye(vidrio)) {
        resultado.innerHTML = "🍾 Vidrio → Contenedor VERDE";
        resultado.style.backgroundColor = "#4CAF50";
        resultado.style.color = "white";

    } else if (incluye(plastico)) {
        resultado.innerHTML = "🛍️ Plástico → Contenedor AMARILLO";
        resultado.style.backgroundColor = "#FFEB3B";
        resultado.style.color = "black";

    } else if (incluye(organico)) {
        resultado.innerHTML = "🍂 Orgánico → Contenedor MARRÓN/GRIS";
        resultado.style.backgroundColor = "#795548";
        resultado.style.color = "white";

    } else {
        resultado.innerHTML = "❌ No se reconoce el residuo. Intenta con otro término.";
        resultado.style.backgroundColor = "#f44336";
        resultado.style.color = "white";
    }
}