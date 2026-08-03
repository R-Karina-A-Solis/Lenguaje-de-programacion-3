function calcularFactura() {

    // 1. DATOS (cadenas y cuantitativos)
    const cliente = document.getElementById("cliente").value;
    const producto = document.getElementById("producto").value;
    const precio = parseFloat(document.getElementById("precio").value);
    const cantidad = parseInt(document.getElementById("cantidad").value);
    const tipo = document.getElementById("tipoCliente").value;

    if (cliente === "" || producto === "" || isNaN(precio) || isNaN(cantidad)) {
        alert("Complete todos los datos");
        return;
    }

    // 2. CÁLCULO
    let total = precio * cantidad;
    let descuento = 0;

    // 3. SWITCH CASE (dato cualitativo)
    switch (tipo) {
        case "vip":
            descuento = total * 0.10;
            break;
        case "premium":
            descuento = total * 0.20;
            break;
        case "normal":
        default:
            descuento = 0;
            break;
    }

    // 4. CÁLCULO DEL IGV (18%)
    let subtotalConDescuento = total - descuento;
    let igv = subtotalConDescuento * 0.18;
    let totalFinal = subtotalConDescuento + igv;

    // 5. MOSTRAR RESULTADOS
    document.getElementById("resultado").style.display = "block";

    document.getElementById("rCliente").innerText = cliente;
    document.getElementById("rProducto").innerText = producto;
    document.getElementById("rTotal").innerText = total.toFixed(2);
    document.getElementById("rDescuento").innerText = descuento.toFixed(2);
    document.getElementById("rIgv").innerText = igv.toFixed(2);
    document.getElementById("rFinal").innerText = totalFinal.toFixed(2);
    document.getElementById("rTipo").innerText = tipo.toUpperCase();
}