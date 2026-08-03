function retirar() {
    let saldo = parseFloat(document.getElementById("saldo").value);
    let monto = parseFloat(document.getElementById("monto").value);
    let resultado = document.getElementById("resultado");

    if (isNaN(saldo) || isNaN(monto)) {
        resultado.innerHTML = "Ingrese valores válidos";
        resultado.className = "error";
        return;
    }

    if (monto <= 0) {
        resultado.innerHTML = "El monto debe ser mayor a 0";
        resultado.className = "error";
    }
    else if (monto > saldo) {
        resultado.innerHTML = "Saldo insuficiente";
        resultado.className = "error";
    }
    else {
        resultado.innerHTML = "Retiro exitoso";
        resultado.className = "ok";
    }
}