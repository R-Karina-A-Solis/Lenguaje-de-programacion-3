function resolver() {

    let a = parseFloat(document.getElementById("a").value);
    let b = parseFloat(document.getElementById("b").value);
    let c = parseFloat(document.getElementById("c").value);

    let resultado = document.getElementById("resultado");

    if (isNaN(a) || isNaN(b) || isNaN(c)) {
        resultado.innerHTML = "Ingrese todos los coeficientes";
        return;
    }

    if (a === 0) {
        resultado.innerHTML = "El coeficiente 'a' no puede ser 0";
        return;
    }

    let discriminante = b*b - 4*a*c;

    if (discriminante > 0) {
        let x1 = (-b + Math.sqrt(discriminante)) / (2*a);
        let x2 = (-b - Math.sqrt(discriminante)) / (2*a);

        resultado.innerHTML = `
            Discriminante > 0 <br>
            Dos raíces reales distintas:<br>
            x₁ = ${x1.toFixed(2)} <br>
            x₂ = ${x2.toFixed(2)}
        `;
    }

    else if (discriminante === 0) {
        let x = (-b) / (2*a);

        resultado.innerHTML = `
            Discriminante = 0 <br>
            Una raíz real doble:<br>
            x = ${x.toFixed(2)}
        `;
    }

    else {
        let parteReal = (-b / (2*a)).toFixed(2);
        let parteImaginaria = (Math.sqrt(-discriminante) / (2*a)).toFixed(2);

        resultado.innerHTML = `
            Discriminante < 0 <br>
            Raíces complejas:<br>
            x₁ = ${parteReal} + ${parteImaginaria}i <br>
            x₂ = ${parteReal} - ${parteImaginaria}i
        `;
    }
}