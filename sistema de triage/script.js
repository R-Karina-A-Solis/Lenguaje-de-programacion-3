function evaluarTriage() {

    let nombre = document.getElementById("nombre").value;
    let edad = parseInt(document.getElementById("edad").value);
    let sexo = document.getElementById("sexo").value;

    let fc = parseFloat(document.getElementById("fc").value);
    let temp = parseFloat(document.getElementById("temp").value);
    let presion = parseFloat(document.getElementById("presion").value);

    let respirar = document.getElementById("respirar").value;
    let consciente = document.getElementById("consciente").value;
    let dolor = document.getElementById("dolor").value;

    let resultado = document.getElementById("resultado");

    if (!nombre || isNaN(edad) || isNaN(fc) || isNaN(temp) || isNaN(presion)) {
        resultado.innerHTML = "❌ Completa todos los campos";
        resultado.style.backgroundColor = "#e53935";
        resultado.style.color = "white";
        return;
    }

    let nivel = "";
    let color = "";
    let especialista = "";

    // 🔴 CRÍTICO
    if (consciente === "no" || respirar === "si" || presion < 80 || fc > 130) {
        nivel = "🔴 ROJO - Emergencia crítica";
        color = "#d32f2f";
        especialista = "🚑 Emergencias / UCI";

    // 🟠 MUY URGENTE
    } else if (fc > 110 || temp > 39) {
        nivel = "🟠 NARANJA - Muy urgente";
        color = "#ef6c00";

        if (respirar === "si") {
            especialista = "🫁 Neumología (pulmones)";
        } else if (fc > 110) {
            especialista = "🫀 Cardiología (corazón)";
        } else {
            especialista = "🏥 Medicina interna";
        }

    // 🟡 MODERADO
    } else if (fc >= 90 || temp >= 37.5 || dolor === "si") {
        nivel = "🟡 AMARILLO - Urgente moderado";
        color = "#fbc02d";

        if (dolor === "si" && presion < 100) {
            especialista = "🫀 Cardiología";
        } else if (respirar === "si") {
            especialista = "🫁 Neumología";
        } else {
            especialista = "🏥 Medicina general";
        }

    // 🟢 ESTABLE
    } else {
        nivel = "🟢 VERDE - No urgente";
        color = "#2e7d32";
        especialista = "🏥 Medicina general / Control rutinario";
    }

    resultado.style.backgroundColor = color;
    resultado.style.color = "white";

    resultado.innerHTML = `
        👤 Paciente: ${nombre} (${sexo}, ${edad} años)<br>
        📊 Estado: ${nivel}<br>
        👨‍⚕️ Derivar a: ${especialista}
    `;
}