function leerHoroscopo() {
    const dia = parseInt(document.getElementById("dia").value);
    const mes = parseInt(document.getElementById("mes").value);
    const resultadoDiv = document.getElementById("resultado");
    
    let signo = "";
    let mensaje = "";

    // Lógica para determinar el signo
    if ((mes == 3 && dia >= 21) || (mes == 4 && dia <= 19)) signo = "Aries";
    else if ((mes == 4 && dia >= 20) || (mes == 5 && dia <= 20)) signo = "Tauro";
    else if ((mes == 5 && dia >= 21) || (mes == 6 && dia <= 20)) signo = "Géminis";
    else if ((mes == 6 && dia >= 21) || (mes == 7 && dia <= 22)) signo = "Cáncer";
    else if ((mes == 7 && dia >= 23) || (mes == 8 && dia <= 22)) signo = "Leo";
    else if ((mes == 8 && dia >= 23) || (mes == 9 && dia <= 22)) signo = "Virgo";
    else if ((mes == 9 && dia >= 23) || (mes == 10 && dia <= 22)) signo = "Libra";
    else if ((mes == 10 && dia >= 23) || (mes == 11 && dia <= 21)) signo = "Escorpio";
    else if ((mes == 11 && dia >= 22) || (mes == 12 && dia <= 21)) signo = "Sagitario";
    else if ((mes == 12 && dia >= 22) || (mes == 1 && dia <= 19)) signo = "Capricornio";
    else if ((mes == 1 && dia >= 20) || (mes == 2 && dia <= 18)) signo = "Acuario";
    else if ((mes == 2 && dia >= 19) || (mes == 3 && dia <= 20)) signo = "Piscis";

    // Asignación de mensajes
    if (signo) {
        const predicciones = {
            Aries: "Hoy es un día para liderar. ¡Tu energía es imparable!",
            Tauro: "La estabilidad llega a tu vida. Disfruta de la calma.",
            Géminis: "Nuevas ideas surgen. Escucha a tu intuición.",
            Cáncer: "Un momento ideal para conectar con tus afectos.",
            Leo: "Brillarás en tu entorno. Aprovecha este protagonismo.",
            Virgo: "Tu atención al detalle te abrirá puertas cerradas.",
            Libra: "El equilibrio vuelve a tu rutina. Sonríe.",
            Escorpio: "Se revelarán secretos positivos. Confía en ti.",
            Sagitario: "La aventura te llama. No temas cambiar de planes.",
            Capricornio: "El esfuerzo dará frutos. Sé paciente.",
            Acuario: "Una idea revolucionaria cambiará tu perspectiva.",
            Piscis: "Tu sensibilidad es tu mayor superpoder hoy."
        };
        mensaje = predicciones[signo];
        resultadoDiv.innerHTML = `<strong>Tu signo es ${signo}</strong><br><br>${mensaje}`;
    } else {
        resultadoDiv.innerText = "Por favor, ingresa una fecha válida.";
    }
}