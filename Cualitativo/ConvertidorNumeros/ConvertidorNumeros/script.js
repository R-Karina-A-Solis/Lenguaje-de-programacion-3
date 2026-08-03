function convertirHasta999(numero) {
    let resultado = "";
    
    if (numero >= 100) {
        let centenas = Math.floor(numero / 100);
        let resto = numero % 100;
        let strCentenas = "";

        // Switch para las centenas (Categoría cualitativa)
        switch (centenas) {
            case 1: strCentenas = "ciento"; break;
            case 2: strCentenas = "doscientos"; break;
            case 3: strCentenas = "trescientos"; break;
            case 4: strCentenas = "cuatrocientos"; break;
            case 5: strCentenas = "quinientos"; break;
            case 6: strCentenas = "seiscientos"; break;
            case 7: strCentenas = "setecientos"; break;
            case 8: strCentenas = "ochocientos"; break;
            case 9: strCentenas = "novecientos"; break;
        }

        if (resto === 0) {
            resultado = strCentenas;
        } else if (resto >= 0 && resto <= 15) {
            // Para números especiales del 1 al 15
            let strEspecial = "";
            switch (resto) {
                case 1: strEspecial = "uno"; break;
                case 2: strEspecial = "dos"; break;
                case 3: strEspecial = "tres"; break;
                case 4: strEspecial = "cuatro"; break;
                case 5: strEspecial = "cinco"; break;
                case 6: strEspecial = "seis"; break;
                case 7: strEspecial = "siete"; break;
                case 8: strEspecial = "ocho"; break;
                case 9: strEspecial = "nueve"; break;
                case 10: strEspecial = "diez"; break;
                case 11: strEspecial = "once"; break;
                case 12: strEspecial = "doce"; break;
                case 13: strEspecial = "trece"; break;
                case 14: strEspecial = "catorce"; break;
                case 15: strEspecial = "quince"; break;
            }
            resultado = strCentenas + " " + strEspecial;
        } else {
            // Para números de 16 a 99
            let decena = Math.floor(resto / 10);
            let unidad = resto % 10;
            let strDecena = "";
            let strUnidad = "";

            // Switch para la decena (Categoría cualitativa)
            switch (decena) {
                case 1: strDecena = "dieci"; break;
                case 2: strDecena = (unidad === 0) ? "veinte" : "veinti"; break;
                case 3: strDecena = "treinta"; break;
                case 4: strDecena = "cuarenta"; break;
                case 5: strDecena = "cincuenta"; break;
                case 6: strDecena = "sesenta"; break;
                case 7: strDecena = "setenta"; break;
                case 8: strDecena = "ochenta"; break;
                case 9: strDecena = "noventa"; break;
            }

            // Switch para la unidad (Categoría cualitativa)
            switch (unidad) {
                case 1: strUnidad = "uno"; break;
                case 2: strUnidad = "dos"; break;
                case 3: strUnidad = "tres"; break;
                case 4: strUnidad = "cuatro"; break;
                case 5: strUnidad = "cinco"; break;
                case 6: strUnidad = "seis"; break;
                case 7: strUnidad = "siete"; break;
                case 8: strUnidad = "ocho"; break;
                case 9: strUnidad = "nueve"; break;
            }

            // Unir las CADENAS
            if (decena >= 3 && unidad > 0) {
                resultado = strCentenas + " " + strDecena + " y " + strUnidad;
            } else {
                resultado = strCentenas + " " + strDecena + strUnidad;
            }
        }
    }
    
    return resultado;
}

function convertirConCase() {
    // 1. DATO CUANTITATIVO
    const numero = parseInt(document.getElementById("numInput").value);
    const output = document.getElementById("output");

    if (isNaN(numero) || numero < 0 || numero > 2000) {
        output.innerText = "Error: Solo de 0 a 2000";
        return;
    }

    // 2. CADENAS (Strings para construir el resultado)
    let palabraFinal = "";

    // 3. USO DE CASE (Para datos cualitativos según el valor)
    if (numero >= 0 && numero <= 15) {
        // Casos especiales únicos del 0 al 15
        switch (numero) {
            case 0: palabraFinal = "cero"; break;
            case 1: palabraFinal = "uno"; break;
            case 10: palabraFinal = "diez"; break;
            case 11: palabraFinal = "once"; break;
            case 12: palabraFinal = "doce"; break;
            case 13: palabraFinal = "trece"; break;
            case 14: palabraFinal = "catorce"; break;
            case 15: palabraFinal = "quince"; break;
            default: /* Maneja 2-9 si fuera necesario */ break;
        }
    } 
    
    // Si no se resolvió en el switch anterior (números mayores a 15)
    if (palabraFinal === "") {
        // Para números de 1000 a 2000
        if (numero >= 1000) {
            let miles = Math.floor(numero / 1000);
            let resto = numero % 1000;
            let strMiles = "";

            // Switch para los miles (Categoría cualitativa)
            switch (miles) {
                case 1: strMiles = "mil"; break;
                case 2: strMiles = "dos mil"; break;
            }

            if (resto === 0) {
                palabraFinal = strMiles;
            } else {
                palabraFinal = strMiles + " " + convertirHasta999(resto);
            }
        } else if (numero >= 100) {
            // Para números de 100 a 999
            palabraFinal = convertirHasta999(numero);
        } else {
            // Para números de 16 a 99
            let decena = Math.floor(numero / 10);
            let unidad = numero % 10;
            let strDecena = "";
            let strUnidad = "";

            // Switch para la decena (Categoría cualitativa)
            switch (decena) {
                case 1: strDecena = "dieci"; break;
                case 2: strDecena = (unidad === 0) ? "veinte" : "veinti"; break;
                case 3: strDecena = "treinta"; break;
                case 4: strDecena = "cuarenta"; break;
                case 5: strDecena = "cincuenta"; break;
                case 6: strDecena = "sesenta"; break;
                case 7: strDecena = "setenta"; break;
                case 8: strDecena = "ochenta"; break;
                case 9: strDecena = "noventa"; break;
            }

            // Switch para la unidad (Categoría cualitativa)
            switch (unidad) {
                case 1: strUnidad = "uno"; break;
                case 2: strUnidad = "dos"; break;
                case 3: strUnidad = "tres"; break;
                case 4: strUnidad = "cuatro"; break;
                case 5: strUnidad = "cinco"; break;
                case 6: strUnidad = "seis"; break;
                case 7: strUnidad = "siete"; break;
                case 8: strUnidad = "ocho"; break;
                case 9: strUnidad = "nueve"; break;
            }

            // Unir las CADENAS
            if (decena >= 3 && unidad > 0) {
                palabraFinal = strDecena + " y " + strUnidad;
            } else {
                palabraFinal = strDecena + strUnidad;
            }
        }
    }

    // Mostrar el resultado final
    output.innerText = palabraFinal;
}