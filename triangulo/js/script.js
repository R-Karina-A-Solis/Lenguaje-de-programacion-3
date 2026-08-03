function calculadora(tipo) {
    let a = parseFloat(document.getElementById("a").value);
    let b = parseFloat(document.getElementById("b").value);
    let resultado;

    if (isNaN(a) || isNaN(b)) {
        document.getElementById("respuesta").innerHTML = "Resultado: Ingrese números válidos";
        return;
    }

    if (tipo == "suma") {
        resultado = a + b;
    } else if (tipo == "resta") {
        resultado = a - b;
    } else if (tipo == "multiplicacion") {
        resultado = a * b;
    } else if (tipo == "division") {
        if (b == 0) {
            document.getElementById("respuesta").innerHTML = "Resultado: No se puede dividir entre 0";
            return;
        }
        resultado = a / b;
    }

    document.getElementById("respuesta").innerHTML = "Resultado: " + resultado.toFixed(2);
}