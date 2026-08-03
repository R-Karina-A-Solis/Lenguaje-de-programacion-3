let preguntasActuales = [];

function cargarPreguntas(){

    let tipo = document.getElementById("tipo").value;
    let contenedor = document.getElementById("preguntas");

    contenedor.innerHTML = "";
    preguntasActuales = [];

    let preguntas = [];

    if(tipo === "carro"){
        preguntas = [
            "¿Está dentro de tu presupuesto?",
            "¿Tiene buen consumo de combustible?",
            "¿Es seguro?",
            "¿Te gusta el diseño?",
            "¿Es fácil conseguir repuestos?"
        ];
    }

    if(tipo === "mudanza"){
        preguntas = [
            "¿Mejora tu calidad de vida?",
            "¿Hay mejores oportunidades de trabajo?",
            "¿Es seguro el lugar?",
            "¿El costo de vida es adecuado?",
            "¿Te sientes motivado a cambiar?"
        ];
    }

    if(tipo === "carrera"){
        preguntas = [
            "¿Te gusta la carrera?",
            "¿Tiene buena demanda laboral?",
            "¿Tiene buen salario futuro?",
            "¿Es fácil para ti estudiarla?",
            "¿Te ves trabajando en eso?"
        ];
    }

    preguntas.forEach((p, i) => {

        contenedor.innerHTML += `
        <div class="pregunta">
            <p>${p}</p>
            <select id="p${i}">
                <option value="2">Sí</option>
                <option value="1">Regular</option>
                <option value="0">No</option>
            </select>
        </div>
        `;

        preguntasActuales.push(i);
    });

    document.getElementById("btnCalcular").style.display = "block";
}

function calcular(){

    let total = 0;
    let max = preguntasActuales.length * 2;

    for(let i=0; i<preguntasActuales.length; i++){
        total += parseInt(document.getElementById(`p${i}`).value);
    }

    let porcentaje = (total / max) * 100;

    let mensaje = "";

    if(porcentaje >= 75){
        mensaje = `✅ Decisión RECOMENDADA (${porcentaje.toFixed(0)}%)`;
    }
    else if(porcentaje >= 50){
        mensaje = `⚠️ Decisión DUDOSA (${porcentaje.toFixed(0)}%)`;
    }
    else{
        mensaje = `❌ NO RECOMENDADO (${porcentaje.toFixed(0)}%)`;
    }

    document.getElementById("resultado").innerHTML = mensaje;
}