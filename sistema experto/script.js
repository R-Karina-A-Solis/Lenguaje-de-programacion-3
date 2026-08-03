function diagnosticar() {

    const nombre = document.getElementById("nombre").value;
    const edad = parseInt(document.getElementById("edad").value) || 0;
    const temperatura = parseFloat(document.getElementById("temperatura").value) || 0;

    const tos = document.getElementById("tos").checked;
    const congestion = document.getElementById("congestion").checked;
    const estornudos = document.getElementById("estornudos").checked;
    const dolorGarganta = document.getElementById("dolorGarganta").checked;
    const dificultad = document.getElementById("dificultad").checked;
    const dolorPecho = document.getElementById("dolorPecho").checked;
    const tosPersistente = document.getElementById("tosPersistente").checked;

    const asma = document.getElementById("asma").checked;
    const diabetes = document.getElementById("diabetes").checked;
    const pulmonar = document.getElementById("pulmonar").checked;

    let diagnostico = "";
    let riesgo = "";
    let tratamiento = "";
    let regla = "";
    let clase = "";

    // NEUMONÍA
    if (
        temperatura >= 39 &&
        tos &&
        dificultad &&
        dolorPecho
    ) {
        diagnostico = "Neumonía Probable";
        riesgo = "ALTO";
        tratamiento = "Acudir inmediatamente a un centro de salud. Mantener hidratación y reposo.";
        regla = "R4: Fiebre alta + Tos + Dolor de pecho + Dificultad respiratoria";
        clase = "grave";
    }

    // IRA GRAVE
    else if (
        (edad < 5 || edad > 60 || asma || diabetes || pulmonar) &&
        temperatura >= 38 &&
        dificultad
    ) {
        diagnostico = "IRA Grave en Paciente de Riesgo";
        riesgo = "ALTO";
        tratamiento = "Derivación inmediata a un establecimiento de salud.";
        regla = "R5: Grupo de riesgo + Fiebre + Dificultad respiratoria";
        clase = "grave";
    }

    // BRONQUITIS
    else if (
        tosPersistente &&
        temperatura >= 38 &&
        dificultad
    ) {
        diagnostico = "Bronquitis Aguda";
        riesgo = "MODERADO";
        tratamiento = "Reposo, hidratación y evaluación médica.";
        regla = "R3: Tos persistente + Fiebre + Dificultad respiratoria";
        clase = "moderado";
    }

    // FARINGITIS
    else if (
        dolorGarganta &&
        temperatura >= 38
    ) {
        diagnostico = "Faringitis";
        riesgo = "MODERADO";
        tratamiento = "Reposo, líquidos abundantes y control médico.";
        regla = "R2: Dolor de garganta + Fiebre";
        clase = "moderado";
    }

    // RESFRIADO COMÚN
    else if (
        tos &&
        congestion &&
        estornudos &&
        temperatura < 38
    ) {
        diagnostico = "Resfriado Común";
        riesgo = "LEVE";
        tratamiento = "Reposo, hidratación y alimentación saludable.";
        regla = "R1: Tos + Congestión nasal + Estornudos";
        clase = "leve";
    }

    // IRA LEVE
    else if (
        tos &&
        congestion &&
        temperatura >= 37 &&
        temperatura < 38
    ) {
        diagnostico = "IRA Leve";
        riesgo = "LEVE";
        tratamiento = "Reposo, hidratación y monitoreo de síntomas.";
        regla = "R6: Tos + Congestión + Fiebre leve";
        clase = "leve";
    }

    else {
        diagnostico = "Información insuficiente";
        riesgo = "SIN CLASIFICAR";
        tratamiento = "Se requieren más síntomas para emitir un diagnóstico.";
        regla = "No se activó ninguna regla.";
        clase = "";
    }

    const resultado = document.getElementById("resultado");

    resultado.innerHTML = `
        <h2>Resultado del Sistema Experto</h2>

        <p><strong>Paciente:</strong> ${nombre}</p>
        <p><strong>Edad:</strong> ${edad} años</p>

        <hr>

        <p><strong>Diagnóstico:</strong> ${diagnostico}</p>

        <p>
            <strong>Nivel de Riesgo:</strong>
            <span class="${clase}">${riesgo}</span>
        </p>

        <p><strong>Regla Activada:</strong> ${regla}</p>

        <hr>

        <p><strong>Tratamiento Orientativo:</strong></p>
        <p>${tratamiento}</p>

        <hr>

        <small>
            Este sistema experto tiene fines académicos y no reemplaza la evaluación de un profesional de salud.
        </small>
    `;
}