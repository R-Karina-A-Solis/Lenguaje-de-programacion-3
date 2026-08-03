function sumar(tipo) {
    let a = parseFloat(document.getElementById("a").value);
    let b = parseFloat(document.getElementById("b").value);
    let c = parseFloat(document.getElementById("c").value);
    let resultado;

    if (isNaN(a) || isNaN(b) || isNaN(c)) {
        document.getElementById("respuesta").innerHTML = "Resultado: Ingrese números válidos";
        return;
    }

    if (tipo == "abc") {
        resultado = a + b + c;
    } else if (tipo == "ab") {
        resultado = a + b;
    } else if (tipo == "ac") {
        resultado = a + c;
    } else if (tipo == "bc") {
        resultado = b + c;
    }

    document.getElementById("respuesta").innerHTML = "Resultado: " + resultado;
}