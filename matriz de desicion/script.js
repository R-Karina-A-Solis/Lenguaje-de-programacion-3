function calcular() {

    let pesos = [];

    document.querySelectorAll("#criterios tr").forEach(fila => {
        pesos.push(
            Number(
                fila.querySelector("input").value
            )
        );
    });

    let filas =
        document.querySelectorAll("#evaluaciones tr");

    let mejorOpcion = "";
    let mejorPuntaje = 0;

    let detalle = "<h3>Resultados</h3><br>";

    filas.forEach(fila => {

        let nombre =
            fila.children[0].innerText;

        let puntaje = 0;

        let inputs =
            fila.querySelectorAll("input");

        inputs.forEach((input,index)=>{

            puntaje +=
                Number(input.value) *
                (pesos[index]/100);

        });

        detalle += `
            ${nombre}: 
            ${puntaje.toFixed(2)}
            puntos <br>
        `;

        if(puntaje > mejorPuntaje){
            mejorPuntaje = puntaje;
            mejorOpcion = nombre;
        }

    });

    detalle += `
        <br><hr><br>
        🏆 Mejor alternativa:
        <strong>${mejorOpcion}</strong>
        <br><br>
        Puntuación:
        ${mejorPuntaje.toFixed(2)}
    `;

    document.getElementById("resultado")
        .innerHTML = detalle;
}