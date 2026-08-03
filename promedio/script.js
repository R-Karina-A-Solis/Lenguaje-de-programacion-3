function calcularPromedio() {
    let nota1 = parseFloat(document.getElementById("nota1").value);
    let nota2 = parseFloat(document.getElementById("nota2").value);
    let nota3 = parseFloat(document.getElementById("nota3").value);
    let resultado = document.getElementById("resultado");

    if (isNaN(nota1) || isNaN(nota2) || isNaN(nota3)) {
        resultado.innerHTML = "Ingrese las 3 notas";
        return;
    }

    if (
        nota1 < 0 || nota1 > 20 ||
        nota2 < 0 || nota2 > 20 ||
        nota3 < 0 || nota3 > 20
    ) {
        resultado.innerHTML = "Las notas deben estar entre 0 y 20";
        return;
    }

    let promedio = (nota1 + nota2 + nota3) / 3;

    if (promedio >= 11) {
        resultado.innerHTML = `Promedio: ${promedio.toFixed(2)} - <span class="aprobado">Aprobado</span>`;
    } else {
        resultado.innerHTML = `Promedio: ${promedio.toFixed(2)} - <span class="reprobado">Reprobado</span>`;
    }
}