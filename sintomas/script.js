/* ============================================
   Sistema Experto Pulmonar - JavaScript
   Motor de diagnóstico basado en puntajes
   ============================================ */

// ========== ALMACENAMIENTO ==========
const Storage = {
    get(key) {
        const data = localStorage.getItem('pulmo_' + key);
        return data ? JSON.parse(data) : null;
    },
    set(key, value) {
        localStorage.setItem('pulmo_' + key, JSON.stringify(value));
    }
};

// ========== ESTADO GLOBAL ==========
let currentUser = null;
let deleteCallback = null;

// ========== DATOS INICIALES ==========
function initDefaultData() {
    if (!Storage.get('initialized')) {
        Storage.set('users', [
            { id: 1, username: 'admin', password: 'admin123', role: 'admin', nombre: 'Administrador', email: 'admin@policlinico.com' },
            { id: 2, username: 'superadmin', password: 'super123', role: 'superadmin', nombre: 'Super Administrador', email: 'super@policlinico.com' }
        ]);

        Storage.set('tiposEnfermedad', [
            { id: 1, nombre: 'Enfermedades Obstructivas', descripcion: 'Afectan el flujo de aire en los pulmones' },
            { id: 2, nombre: 'Enfermedades Infecciosas', descripcion: 'Causadas por bacterias, virus u hongos' },
            { id: 3, nombre: 'Enfermedades Restrictivas', descripcion: 'Limitan la capacidad pulmonar' }
        ]);

        Storage.set('sintomas', [
            { id: 1, nombre: 'Tos persistente', tipo: 'si_no' },
            { id: 2, nombre: 'Dificultad para respirar', tipo: 'si_no' },
            { id: 3, nombre: 'Sibilancias (pitos)', tipo: 'si_no' },
            { id: 4, nombre: 'Dolor torácico', tipo: 'si_no' },
            { id: 5, nombre: 'Fiebre', tipo: 'si_no' },
            { id: 6, nombre: 'Expectoración (flema)', tipo: 'opciones', opciones: ['Sin flema', 'Clara', 'Amarilla', 'Verdosa', 'Con sangre'] },
            { id: 7, nombre: 'Frecuencia respiratoria (rpm)', tipo: 'numerico' },
            { id: 8, nombre: 'Saturación de oxígeno (%)', tipo: 'numerico' },
            { id: 9, nombre: 'Fatiga / cansancio', tipo: 'si_no' },
            { id: 10, nombre: 'Pérdida de peso', tipo: 'si_no' },
            { id: 11, nombre: 'Sudoración nocturna', tipo: 'si_no' },
            { id: 12, nombre: 'Opresión en el pecho', tipo: 'si_no' }
        ]);

        Storage.set('enfermedades', [
            {
                id: 1, nombre: 'Asma', tipoId: 1,
                descripcion: 'Inflamación crónica de las vías respiratorias',
                sintomas: [
                    { sintomaId: 1, puntaje: 8 }, { sintomaId: 2, puntaje: 9 },
                    { sintomaId: 3, puntaje: 10 }, { sintomaId: 6, puntaje: 5 },
                    { sintomaId: 9, puntaje: 6 }, { sintomaId: 12, puntaje: 7 }
                ]
            },
            {
                id: 2, nombre: 'Bronquitis Aguda', tipoId: 2,
                descripcion: 'Inflamación de los bronquios por infección',
                sintomas: [
                    { sintomaId: 1, puntaje: 10 }, { sintomaId: 5, puntaje: 8 },
                    { sintomaId: 6, puntaje: 9 }, { sintomaId: 2, puntaje: 6 },
                    { sintomaId: 4, puntaje: 5 }
                ]
            },
            {
                id: 3, nombre: 'Neumonía', tipoId: 2,
                descripcion: 'Infección pulmonar que inflama los alvéolos',
                sintomas: [
                    { sintomaId: 1, puntaje: 9 }, { sintomaId: 5, puntaje: 10 },
                    { sintomaId: 2, puntaje: 9 }, { sintomaId: 4, puntaje: 8 },
                    { sintomaId: 6, puntaje: 8 }, { sintomaId: 7, puntaje: 7 },
                    { sintomaId: 8, puntaje: 9 }
                ]
            },
            {
                id: 4, nombre: 'EPOC', tipoId: 1,
                descripcion: 'Enfermedad Pulmonar Obstructiva Crónica',
                sintomas: [
                    { sintomaId: 1, puntaje: 9 }, { sintomaId: 2, puntaje: 10 },
                    { sintomaId: 3, puntaje: 8 }, { sintomaId: 6, puntaje: 7 },
                    { sintomaId: 9, puntaje: 8 }, { sintomaId: 10, puntaje: 6 }
                ]
            },
            {
                id: 5, nombre: 'Tuberculosis', tipoId: 2,
                descripcion: 'Infección bacteriana pulmonar crónica',
                sintomas: [
                    { sintomaId: 1, puntaje: 10 }, { sintomaId: 5, puntaje: 8 },
                    { sintomaId: 6, puntaje: 9 }, { sintomaId: 10, puntaje: 9 },
                    { sintomaId: 11, puntaje: 10 }, { sintomaId: 9, puntaje: 7 }
                ]
            }
        ]);

        Storage.set('medicinas', [
            { id: 1, nombre: 'Salbutamol', dosis: '100mcg/inhalación', descripcion: 'Broncodilatador de acción rápida' },
            { id: 2, nombre: 'Budesonida', dosis: '200mcg/inhalación', descripcion: 'Corticosteroide inhalado' },
            { id: 3, nombre: 'Amoxicilina', dosis: '500mg c/8h', descripcion: 'Antibiótico de amplio espectro' },
            { id: 4, nombre: 'Azitromicina', dosis: '500mg/día', descripcion: 'Antibiótico macrólido' },
            { id: 5, nombre: 'Paracetamol', dosis: '500mg c/6h', descripcion: 'Analgésico y antipirético' },
            { id: 6, nombre: 'Prednisona', dosis: '20-40mg/día', descripcion: 'Corticosteroide oral' },
            { id: 7, nombre: 'Isoniazida', dosis: '300mg/día', descripcion: 'Antituberculoso' },
            { id: 8, nombre: 'Rifampicina', dosis: '600mg/día', descripcion: 'Antituberculoso' },
            { id: 9, nombre: 'Tiotropio', dosis: '18mcg/día', descripcion: 'Broncodilatador de larga duración' },
            { id: 10, nombre: 'Ambroxol', dosis: '30mg c/8h', descripcion: 'Mucolítico y expectorante' }
        ]);

        Storage.set('tratamientos', [
            { id: 1, enfermedadId: 1, descripcion: 'Tratamiento broncodilatador y antiinflamatorio', medicinaIds: [1, 2] },
            { id: 2, enfermedadId: 2, descripcion: 'Antibiótico y sintomáticos', medicinaIds: [3, 5, 10] },
            { id: 3, enfermedadId: 3, descripcion: 'Antibiótico IV/oral según gravedad', medicinaIds: [3, 4, 5, 6] },
            { id: 4, enfermedadId: 4, descripcion: 'Broncodilatadores y rehabilitación', medicinaIds: [1, 9, 2] },
            { id: 5, enfermedadId: 5, descripcion: 'Esquema antituberculoso estándar', medicinaIds: [7, 8] }
        ]);

        Storage.set('tratamientosGenerales', [
            { id: 1, edadMin: 0, edadMax: 12, pesoMin: 5, pesoMax: 40, indicaciones: 'Dosis pediátrica: ajustar según peso (mg/kg). Usar inhaladores con cámara espaciadora.' },
            { id: 2, edadMin: 13, edadMax: 59, pesoMin: 40, pesoMax: 100, indicaciones: 'Dosis estándar adulta. Monitorear función hepática con tratamientos prolongados.' },
            { id: 3, edadMin: 60, edadMax: 120, pesoMin: 40, pesoMax: 120, indicaciones: 'Reducir dosis 25-50% en adultos mayores. Vigilar interacciones medicamentosas.' }
        ]);

        Storage.set('pacientes', []);
        Storage.set('medicos', []);
        Storage.set('diagnosticos', []);
        Storage.set('sintomasPacientes', []);
        Storage.set('historiasClinicas', []);
        Storage.set('recetas', []);
        Storage.set('nextId', { pacientes: 1, medicos: 1, diagnosticos: 1, recetas: 1, tipos: 4, sintomas: 13, enfermedades: 6, medicinas: 11, tratamientos: 6, tg: 4 });
        Storage.set('initialized', true);
    }

    repararDatosBase();
}

function repararDatosBase() {
    const enfermedades = Storage.get('enfermedades') || [];
    const sintomas = Storage.get('sintomas') || [];

    if (enfermedades.length === 0 || sintomas.length === 0) {
        localStorage.removeItem('pulmo_initialized');
        initDefaultData();
        return;
    }

    const enfermedadesReparadas = enfermedades.map(enf => ({
        ...enf,
        sintomas: Array.isArray(enf.sintomas) ? enf.sintomas : []
    }));

    Storage.set('enfermedades', enfermedadesReparadas);
}

function getNextId(entity) {
    const nextId = Storage.get('nextId') || {};
    const id = nextId[entity] || 1;
    nextId[entity] = id + 1;
    Storage.set('nextId', nextId);
    return id;
}

// ========== UTILIDADES ==========
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function calcularEdad(fechaNac) {
    const hoy = new Date();
    const nac = new Date(fechaNac);
    let edad = hoy.getFullYear() - nac.getFullYear();
    const m = hoy.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
    return edad;
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-PE');
}

function formatDateTime(dateStr) {
    return new Date(dateStr).toLocaleString('es-PE');
}

function emptyTable(msg) {
    return `<div class="empty-state"><span>📭</span><p>${msg}</p></div>`;
}

function confirmDelete(message, callback) {
    document.getElementById('modal-message').textContent = message;
    document.getElementById('modal').classList.remove('hidden');
    deleteCallback = callback;
}

// ========== AUTENTICACIÓN (RF1, RF19) ==========
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const users = Storage.get('users') || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        Storage.set('session', user);
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        initApp();
    } else {
        const err = document.getElementById('login-error');
        err.textContent = 'Usuario o contraseña incorrectos';
        err.classList.remove('hidden');
    }
}

function handleLogout() {
    currentUser = null;
    Storage.set('session', null);
    document.getElementById('app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-form').reset();
    document.getElementById('login-error').classList.add('hidden');
}

// ========== NAVEGACIÓN ==========
function navigateTo(section) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('section-' + section).classList.add('active');
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    const titles = {
        dashboard: 'Dashboard', pacientes: 'Gestión de Pacientes', medicos: 'Gestión de Médicos',
        enfermedades: 'Enfermedades', sintomas: 'Síntomas', diagnostico: 'Diagnóstico Experto',
        tratamientos: 'Tratamientos', medicinas: 'Medicinas', historia: 'Historia Clínica', perfil: 'Mi Perfil'
    };
    document.getElementById('section-title').textContent = titles[section] || section;

    const renderers = {
        dashboard: renderDashboard, pacientes: renderPacientes, medicos: renderMedicos,
        enfermedades: renderEnfermedades, sintomas: renderSintomas, diagnostico: renderDiagnostico,
        tratamientos: renderTratamientos, medicinas: renderMedicinas, historia: renderHistoria, perfil: renderPerfil
    };
    if (renderers[section]) renderers[section]();
}

// ========== DASHBOARD (RF2) ==========
function renderDashboard() {
    const pacientes = Storage.get('pacientes') || [];
    const medicos = Storage.get('medicos') || [];
    const diagnosticos = Storage.get('diagnosticos') || [];
    const enfermedades = Storage.get('enfermedades') || [];

    document.getElementById('stat-pacientes').textContent = pacientes.length;
    document.getElementById('stat-medicos').textContent = medicos.length;
    document.getElementById('stat-diagnosticos').textContent = diagnosticos.length;
    document.getElementById('stat-enfermedades').textContent = enfermedades.length;

    const recent = diagnosticos.slice(-5).reverse();
    const container = document.getElementById('recent-diagnostics');

    if (recent.length === 0) {
        container.innerHTML = emptyTable('No hay diagnósticos registrados aún');
        return;
    }

    let html = '<table><thead><tr><th>Fecha</th><th>Paciente</th><th>Resultado Principal</th><th>Probabilidad</th></tr></thead><tbody>';
    recent.forEach(d => {
        const pac = pacientes.find(p => p.id === d.pacienteId);
        const top = d.resultados.sort((a, b) => b.probabilidad - a.probabilidad)[0];
        const enf = (Storage.get('enfermedades') || []).find(e => e.id === top?.enfermedadId);
        html += `<tr>
            <td>${formatDateTime(d.fecha)}</td>
            <td>${pac ? pac.nombres + ' ' + pac.apellidos : 'N/A'}</td>
            <td>${enf ? enf.nombre : 'N/A'}</td>
            <td><span class="badge badge-${top?.probabilidad >= 60 ? 'danger' : top?.probabilidad >= 30 ? 'warning' : 'success'}">${top?.probabilidad?.toFixed(1)}%</span></td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// ========== PACIENTES (RF3, RF4) ==========
function renderPacientes() {
    const pacientes = Storage.get('pacientes') || [];
    const search = (document.getElementById('search-paciente')?.value || '').toLowerCase();
    const filtered = pacientes.filter(p =>
        p.dni.includes(search) ||
        p.nombres.toLowerCase().includes(search) ||
        p.apellidos.toLowerCase().includes(search)
    );

    const container = document.getElementById('tabla-pacientes');
    if (filtered.length === 0) {
        container.innerHTML = emptyTable('No hay pacientes registrados');
        return;
    }

    let html = '<table><thead><tr><th>DNI</th><th>Nombre Completo</th><th>Teléfono</th><th>Edad</th><th>Peso</th><th>Altura</th><th>Acciones</th></tr></thead><tbody>';
    filtered.forEach(p => {
        html += `<tr>
            <td>${p.dni}</td>
            <td>${p.nombres} ${p.apellidos}</td>
            <td>${p.telefono || '-'}</td>
            <td>${calcularEdad(p.fechaNac)} años</td>
            <td>${p.peso} kg</td>
            <td>${p.altura} cm</td>
            <td class="table-actions">
                <button class="btn-icon btn-edit" onclick="editPaciente(${p.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deletePaciente(${p.id})">🗑️</button>
            </td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showPacienteForm(paciente = null) {
    document.getElementById('form-paciente').classList.remove('hidden');
    document.getElementById('form-paciente-title').textContent = paciente ? 'Editar Paciente' : 'Registrar Paciente';
    document.getElementById('paciente-id').value = paciente?.id || '';
    document.getElementById('pac-dni').value = paciente?.dni || '';
    document.getElementById('pac-nombres').value = paciente?.nombres || '';
    document.getElementById('pac-apellidos').value = paciente?.apellidos || '';
    document.getElementById('pac-telefono').value = paciente?.telefono || '';
    document.getElementById('pac-email').value = paciente?.email || '';
    document.getElementById('pac-fecha-nac').value = paciente?.fechaNac || '';
    document.getElementById('pac-altura').value = paciente?.altura || '';
    document.getElementById('pac-peso').value = paciente?.peso || '';
}

function savePaciente(e) {
    e.preventDefault();
    const pacientes = Storage.get('pacientes') || [];
    const id = document.getElementById('paciente-id').value;
    const data = {
        dni: document.getElementById('pac-dni').value.trim(),
        nombres: document.getElementById('pac-nombres').value.trim(),
        apellidos: document.getElementById('pac-apellidos').value.trim(),
        telefono: document.getElementById('pac-telefono').value.trim(),
        email: document.getElementById('pac-email').value.trim(),
        fechaNac: document.getElementById('pac-fecha-nac').value,
        altura: parseFloat(document.getElementById('pac-altura').value),
        peso: parseFloat(document.getElementById('pac-peso').value)
    };

    if (id) {
        const idx = pacientes.findIndex(p => p.id === parseInt(id));
        pacientes[idx] = { ...pacientes[idx], ...data };
    } else {
        if (pacientes.some(p => p.dni === data.dni)) {
            showToast('Ya existe un paciente con ese DNI', 'error');
            return;
        }
        pacientes.push({ id: getNextId('pacientes'), ...data });
    }

    Storage.set('pacientes', pacientes);
    document.getElementById('form-paciente').classList.add('hidden');
    document.getElementById('paciente-form').reset();
    showToast('Paciente guardado correctamente');
    renderPacientes();
}

function editPaciente(id) {
    const pac = (Storage.get('pacientes') || []).find(p => p.id === id);
    if (pac) showPacienteForm(pac);
}

function deletePaciente(id) {
    confirmDelete('¿Está seguro de eliminar este paciente?', () => {
        let pacientes = Storage.get('pacientes') || [];
        pacientes = pacientes.filter(p => p.id !== id);
        Storage.set('pacientes', pacientes);
        showToast('Paciente eliminado');
        renderPacientes();
    });
}

// ========== MÉDICOS (RF5, RF6) ==========
function renderMedicos() {
    const medicos = Storage.get('medicos') || [];
    const container = document.getElementById('tabla-medicos');

    if (medicos.length === 0) {
        container.innerHTML = emptyTable('No hay médicos registrados');
        return;
    }

    let html = '<table><thead><tr><th>DNI</th><th>Nombre</th><th>Especialidad</th><th>Teléfono</th><th>Email</th><th>Acciones</th></tr></thead><tbody>';
    medicos.forEach(m => {
        html += `<tr>
            <td>${m.dni}</td>
            <td>${m.nombres} ${m.apellidos}</td>
            <td><span class="badge badge-admin">${m.especialidad}</span></td>
            <td>${m.telefono || '-'}</td>
            <td>${m.email || '-'}</td>
            <td class="table-actions">
                <button class="btn-icon btn-edit" onclick="editMedico(${m.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteMedico(${m.id})">🗑️</button>
            </td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showMedicoForm(medico = null) {
    document.getElementById('form-medico').classList.remove('hidden');
    document.getElementById('form-medico-title').textContent = medico ? 'Editar Médico' : 'Registrar Médico';
    document.getElementById('medico-id').value = medico?.id || '';
    document.getElementById('med-dni').value = medico?.dni || '';
    document.getElementById('med-nombres').value = medico?.nombres || '';
    document.getElementById('med-apellidos').value = medico?.apellidos || '';
    document.getElementById('med-telefono').value = medico?.telefono || '';
    document.getElementById('med-email').value = medico?.email || '';
    document.getElementById('med-fecha-nac').value = medico?.fechaNac || '';
    document.getElementById('med-especialidad').value = medico?.especialidad || '';
}

function saveMedico(e) {
    e.preventDefault();
    const medicos = Storage.get('medicos') || [];
    const id = document.getElementById('medico-id').value;
    const data = {
        dni: document.getElementById('med-dni').value.trim(),
        nombres: document.getElementById('med-nombres').value.trim(),
        apellidos: document.getElementById('med-apellidos').value.trim(),
        telefono: document.getElementById('med-telefono').value.trim(),
        email: document.getElementById('med-email').value.trim(),
        fechaNac: document.getElementById('med-fecha-nac').value,
        especialidad: document.getElementById('med-especialidad').value.trim()
    };

    if (id) {
        const idx = medicos.findIndex(m => m.id === parseInt(id));
        medicos[idx] = { ...medicos[idx], ...data };
    } else {
        medicos.push({ id: getNextId('medicos'), ...data });
    }

    Storage.set('medicos', medicos);
    document.getElementById('form-medico').classList.add('hidden');
    document.getElementById('medico-form').reset();
    showToast('Médico guardado correctamente');
    renderMedicos();
}

function editMedico(id) {
    const med = (Storage.get('medicos') || []).find(m => m.id === id);
    if (med) showMedicoForm(med);
}

function deleteMedico(id) {
    confirmDelete('¿Está seguro de eliminar este médico?', () => {
        let medicos = Storage.get('medicos') || [];
        medicos = medicos.filter(m => m.id !== id);
        Storage.set('medicos', medicos);
        showToast('Médico eliminado');
        renderMedicos();
    });
}

// ========== SÍNTOMAS (RF8) ==========
function renderSintomas() {
    const sintomas = Storage.get('sintomas') || [];
    const container = document.getElementById('tabla-sintomas');
    const tipoLabels = { si_no: 'Sí/No', opciones: 'Opciones', numerico: 'Numérico' };

    let html = '<table><thead><tr><th>ID</th><th>Nombre</th><th>Tipo</th><th>Opciones</th><th>Acciones</th></tr></thead><tbody>';
    sintomas.forEach(s => {
        html += `<tr>
            <td>${s.id}</td>
            <td>${s.nombre}</td>
            <td><span class="badge badge-admin">${tipoLabels[s.tipo]}</span></td>
            <td>${s.opciones ? s.opciones.join(', ') : '-'}</td>
            <td class="table-actions">
                <button class="btn-icon btn-edit" onclick="editSintoma(${s.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteSintoma(${s.id})">🗑️</button>
            </td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showSintomaForm(sintoma = null) {
    document.getElementById('form-sintoma').classList.remove('hidden');
    document.getElementById('form-sintoma-title').textContent = sintoma ? 'Editar Síntoma' : 'Registrar Síntoma';
    document.getElementById('sintoma-id').value = sintoma?.id || '';
    document.getElementById('sin-nombre').value = sintoma?.nombre || '';
    document.getElementById('sin-tipo').value = sintoma?.tipo || '';
    document.getElementById('sin-opciones').value = sintoma?.opciones?.join(', ') || '';
    document.getElementById('opciones-container').style.display = sintoma?.tipo === 'opciones' ? 'block' : 'none';
}

function saveSintoma(e) {
    e.preventDefault();
    const sintomas = Storage.get('sintomas') || [];
    const id = document.getElementById('sintoma-id').value;
    const tipo = document.getElementById('sin-tipo').value;
    const data = {
        nombre: document.getElementById('sin-nombre').value.trim(),
        tipo: tipo,
        opciones: tipo === 'opciones' ? document.getElementById('sin-opciones').value.split(',').map(o => o.trim()) : null
    };

    if (id) {
        const idx = sintomas.findIndex(s => s.id === parseInt(id));
        sintomas[idx] = { ...sintomas[idx], ...data };
    } else {
        sintomas.push({ id: getNextId('sintomas'), ...data });
    }

    Storage.set('sintomas', sintomas);
    document.getElementById('form-sintoma').classList.add('hidden');
    document.getElementById('sintoma-form').reset();
    showToast('Síntoma guardado');
    renderSintomas();
}

function editSintoma(id) {
    const s = (Storage.get('sintomas') || []).find(s => s.id === id);
    if (s) showSintomaForm(s);
}

function deleteSintoma(id) {
    confirmDelete('¿Eliminar este síntoma?', () => {
        let sintomas = Storage.get('sintomas') || [];
        sintomas = sintomas.filter(s => s.id !== id);
        Storage.set('sintomas', sintomas);
        showToast('Síntoma eliminado');
        renderSintomas();
    });
}

// ========== ENFERMEDADES (RF7, RF9, RF10) ==========
function renderEnfermedades() {
    const tipos = Storage.get('tiposEnfermedad') || [];
    const enfermedades = Storage.get('enfermedades') || [];
    const sintomas = Storage.get('sintomas') || [];

    // Tipos
    let htmlTipos = '<table><thead><tr><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead><tbody>';
    tipos.forEach(t => {
        htmlTipos += `<tr><td>${t.nombre}</td><td>${t.descripcion || '-'}</td>
            <td><button class="btn-icon btn-delete" onclick="deleteTipo(${t.id})">🗑️</button></td></tr>`;
    });
    htmlTipos += '</tbody></table>';
    document.getElementById('tabla-tipos').innerHTML = htmlTipos;

    // Enfermedades
    let htmlEnf = '<table><thead><tr><th>Enfermedad</th><th>Tipo</th><th>Síntomas Asignados</th><th>Acciones</th></tr></thead><tbody>';
    enfermedades.forEach(e => {
        const tipo = tipos.find(t => t.id === e.tipoId);
        const sinCount = e.sintomas?.length || 0;
        htmlEnf += `<tr>
            <td><strong>${e.nombre}</strong><br><small>${e.descripcion || ''}</small></td>
            <td>${tipo?.nombre || '-'}</td>
            <td><span class="badge badge-success">${sinCount} síntomas</span></td>
            <td class="table-actions">
                <button class="btn-icon btn-edit" onclick="editEnfermedad(${e.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteEnfermedad(${e.id})">🗑️</button>
            </td>
        </tr>`;
    });
    htmlEnf += '</tbody></table>';
    document.getElementById('tabla-enfermedades').innerHTML = htmlEnf;

    // Select tipos
    const selTipo = document.getElementById('enf-tipo');
    selTipo.innerHTML = tipos.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('');
}

function renderSintomasAsignacion(enfermedad = null) {
    const sintomas = Storage.get('sintomas') || [];
    const container = document.getElementById('sintomas-asignacion');
    container.innerHTML = sintomas.map(s => {
        const asignado = enfermedad?.sintomas?.find(ss => ss.sintomaId === s.id);
        return `<div class="sin-asign-item">
            <input type="checkbox" id="asig-${s.id}" ${asignado ? 'checked' : ''}>
            <label for="asig-${s.id}">${s.nombre}</label>
            <input type="number" id="punt-${s.id}" min="1" max="10" value="${asignado?.puntaje || 5}" placeholder="Puntaje">
        </div>`;
    }).join('');
}

function showEnfermedadForm(enfermedad = null) {
    document.getElementById('form-enfermedad').classList.remove('hidden');
    document.getElementById('form-enfermedad-title').textContent = enfermedad ? 'Editar Enfermedad' : 'Registrar Enfermedad';
    document.getElementById('enfermedad-id').value = enfermedad?.id || '';
    document.getElementById('enf-nombre').value = enfermedad?.nombre || '';
    document.getElementById('enf-tipo').value = enfermedad?.tipoId || '';
    document.getElementById('enf-descripcion').value = enfermedad?.descripcion || '';
    renderSintomasAsignacion(enfermedad);
}

function saveTipoEnfermedad(e) {
    e.preventDefault();
    const tipos = Storage.get('tiposEnfermedad') || [];
    tipos.push({
        id: getNextId('tipos'),
        nombre: document.getElementById('tipo-nombre').value.trim(),
        descripcion: document.getElementById('tipo-descripcion').value.trim()
    });
    Storage.set('tiposEnfermedad', tipos);
    document.getElementById('form-tipo-enfermedad').classList.add('hidden');
    document.getElementById('tipo-enfermedad-form').reset();
    showToast('Tipo de enfermedad registrado');
    renderEnfermedades();
}

function saveEnfermedad(e) {
    e.preventDefault();
    const enfermedades = Storage.get('enfermedades') || [];
    const id = document.getElementById('enfermedad-id').value;
    const sintomas = Storage.get('sintomas') || [];

    const sintomasAsignados = sintomas.filter(s => document.getElementById('asig-' + s.id)?.checked)
        .map(s => ({
            sintomaId: s.id,
            puntaje: parseInt(document.getElementById('punt-' + s.id).value) || 5
        }));

    const data = {
        nombre: document.getElementById('enf-nombre').value.trim(),
        tipoId: parseInt(document.getElementById('enf-tipo').value),
        descripcion: document.getElementById('enf-descripcion').value.trim(),
        sintomas: sintomasAsignados
    };

    if (id) {
        const idx = enfermedades.findIndex(e => e.id === parseInt(id));
        enfermedades[idx] = { ...enfermedades[idx], ...data };
    } else {
        enfermedades.push({ id: getNextId('enfermedades'), ...data });
    }

    Storage.set('enfermedades', enfermedades);
    document.getElementById('form-enfermedad').classList.add('hidden');
    showToast('Enfermedad guardada con síntomas asignados');
    renderEnfermedades();
}

function editEnfermedad(id) {
    const e = (Storage.get('enfermedades') || []).find(e => e.id === id);
    if (e) showEnfermedadForm(e);
}

function deleteEnfermedad(id) {
    confirmDelete('¿Eliminar esta enfermedad?', () => {
        let enfermedades = Storage.get('enfermedades') || [];
        enfermedades = enfermedades.filter(e => e.id !== id);
        Storage.set('enfermedades', enfermedades);
        showToast('Enfermedad eliminada');
        renderEnfermedades();
    });
}

function deleteTipo(id) {
    confirmDelete('¿Eliminar este tipo de enfermedad?', () => {
        let tipos = Storage.get('tiposEnfermedad') || [];
        tipos = tipos.filter(t => t.id !== id);
        Storage.set('tiposEnfermedad', tipos);
        showToast('Tipo eliminado');
        renderEnfermedades();
    });
}

// ========== MOTOR DE DIAGNÓSTICO EXPERTO (RF11, RF12) ==========
function renderDiagnostico() {
    const pacientes = Storage.get('pacientes') || [];
    const medicos = Storage.get('medicos') || [];
    const sintomas = Storage.get('sintomas') || [];

    const selPac = document.getElementById('diag-paciente');
    selPac.innerHTML = '<option value="">Seleccionar paciente...</option>' +
        pacientes.map(p => `<option value="${p.id}">${p.nombres} ${p.apellidos} (DNI: ${p.dni})</option>`).join('');

    const selMed = document.getElementById('diag-medico');
    selMed.innerHTML = '<option value="">Seleccionar médico...</option>' +
        medicos.map(m => `<option value="${m.id}">Dr. ${m.nombres} ${m.apellidos}</option>`).join('');

    const container = document.getElementById('diag-sintomas-form');
    const tipoLabels = { si_no: 'Sí/No', opciones: 'Opciones', numerico: 'Numérico' };

    container.innerHTML = sintomas.map(s => {
        let input = '';
        if (s.tipo === 'si_no') {
            input = `<select id="diag-sin-${s.id}" class="diag-input">
                <option value="">--</option><option value="si">Sí</option><option value="no">No</option>
            </select>`;
        } else if (s.tipo === 'opciones') {
            input = `<select id="diag-sin-${s.id}" class="diag-input">
                <option value="">--</option>
                ${s.opciones.map(o => `<option value="${o}">${o}</option>`).join('')}
            </select>`;
        } else {
            input = `<input type="number" id="diag-sin-${s.id}" class="diag-input" placeholder="Ingrese valor">`;
        }
        return `<div class="diag-sintoma-item">
            <label>${s.nombre} <span class="badge badge-admin tipo-badge">${tipoLabels[s.tipo]}</span></label>
            ${input}
        </div>`;
    }).join('');

    renderDiagnosticosHistorial();
}

function evaluarSintoma(sintoma, valor, enfermedadSintoma) {
    if (!valor || valor === '' || valor === 'no') return 0;

    if (sintoma.tipo === 'si_no' && valor === 'si') {
        return enfermedadSintoma.puntaje;
    }

    if (sintoma.tipo === 'opciones' && valor) {
        const idx = sintoma.opciones.indexOf(valor);
        const factor = (idx + 1) / sintoma.opciones.length;
        return enfermedadSintoma.puntaje * factor;
    }

    if (sintoma.tipo === 'numerico' && valor) {
        const num = parseFloat(valor);
        if (sintoma.nombre.includes('Saturación')) {
            if (num < 90) return enfermedadSintoma.puntaje;
            if (num < 95) return enfermedadSintoma.puntaje * 0.5;
            return 0;
        }
        if (sintoma.nombre.includes('Frecuencia')) {
            if (num > 24) return enfermedadSintoma.puntaje;
            if (num > 20) return enfermedadSintoma.puntaje * 0.6;
            return 0;
        }
        return enfermedadSintoma.puntaje * 0.5;
    }

    return 0;
}

function procesarDiagnostico(e) {
    e.preventDefault();

    try {
        const pacienteId = parseInt(document.getElementById('diag-paciente').value, 10);
        const medicoId = parseInt(document.getElementById('diag-medico').value, 10) || null;

        if (!pacienteId) {
            showToast('Seleccione un paciente', 'error');
            return;
        }

        const paciente = (Storage.get('pacientes') || []).find(p => p.id === pacienteId);
        if (!paciente) {
            showToast('Paciente no encontrado. Regístrelo nuevamente.', 'error');
            return;
        }

        const enfermedades = Storage.get('enfermedades') || [];
        const sintomas = Storage.get('sintomas') || [];
        const tratamientos = Storage.get('tratamientos') || [];
        const medicinas = Storage.get('medicinas') || [];

        if (enfermedades.length === 0) {
            showToast('No hay enfermedades registradas. Vaya a Enfermedades y cargue la base.', 'error');
            return;
        }

        const respuestas = {};
        sintomas.forEach(s => {
            const el = document.getElementById('diag-sin-' + s.id);
            if (el) respuestas[s.id] = el.value;
        });

        const resultados = enfermedades.map(enf => {
            let puntajeObtenido = 0;
            let puntajeMaximo = 0;

            (enf.sintomas || []).forEach(es => {
                const sintoma = sintomas.find(item => item.id === es.sintomaId);
                puntajeMaximo += es.puntaje;
                if (sintoma) {
                    puntajeObtenido += evaluarSintoma(sintoma, respuestas[sintoma.id], es);
                }
            });

            const probabilidad = puntajeMaximo > 0 ? (puntajeObtenido / puntajeMaximo) * 100 : 0;
            const tratamiento = tratamientos.find(t => t.enfermedadId === enf.id);

            return {
                enfermedadId: enf.id,
                nombre: enf.nombre,
                puntajeObtenido,
                puntajeMaximo,
                probabilidad,
                tratamientoId: tratamiento?.id || null
            };
        }).filter(r => r.probabilidad > 0)
          .sort((a, b) => b.probabilidad - a.probabilidad);

        if (resultados.length === 0) {
            showToast('No se detectaron enfermedades con los síntomas ingresados', 'error');
            return;
        }

        const diagnostico = {
            id: getNextId('diagnosticos'),
            pacienteId,
            medicoId,
            fecha: new Date().toISOString(),
            respuestas,
            resultados
        };

        const diagnosticos = Storage.get('diagnosticos') || [];
        diagnosticos.push(diagnostico);
        Storage.set('diagnosticos', diagnosticos);

        // Guardar síntomas del paciente (RF17)
        const sintomasPac = Storage.get('sintomasPacientes') || [];
        sintomas.forEach(s => {
            if (respuestas[s.id]) {
                sintomasPac.push({
                    pacienteId, sintomaId: s.id, valor: respuestas[s.id],
                    fecha: new Date().toISOString()
                });
            }
        });
        Storage.set('sintomasPacientes', sintomasPac);

        // Historia clínica (RF18)
        const historias = Storage.get('historiasClinicas') || [];
        const topResult = resultados[0];
        historias.push({
            pacienteId,
            fecha: new Date().toISOString(),
            tipo: 'diagnostico',
            descripcion: `Diagnóstico: ${topResult.nombre} (${topResult.probabilidad.toFixed(1)}% probabilidad)`,
            diagnosticoId: diagnostico.id
        });
        Storage.set('historiasClinicas', historias);

        // Generar receta (RF13)
        generarReceta(paciente, resultados, tratamientos, medicinas);

        mostrarResultados(resultados, paciente, tratamientos, medicinas);
        renderDiagnosticosHistorial();
        renderDashboard();
        showToast('Diagnóstico procesado exitosamente');

        const resultadosCard = document.getElementById('resultados-diagnostico');
        resultadosCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
        console.error('Error al procesar diagnóstico:', error);
        showToast('Error al procesar el diagnóstico. Revise la consola (F12).', 'error');
    }
}

function generarReceta(paciente, resultados, tratamientos, medicinas) {
    const recetas = Storage.get('recetas') || [];
    const edad = calcularEdad(paciente.fechaNac);
    const tg = (Storage.get('tratamientosGenerales') || []).find(t =>
        edad >= t.edadMin && edad <= t.edadMax &&
        paciente.peso >= t.pesoMin && paciente.peso <= t.pesoMax
    );

    resultados.filter(r => r.probabilidad >= 20).forEach(r => {
        const trat = tratamientos.find(t => t.id === r.tratamientoId);
        if (trat) {
            const meds = trat.medicinaIds.map(id => medicinas.find(m => m.id === id)).filter(Boolean);
            const dosisAjustada = meds.map(m => {
                const factorPeso = paciente.peso / 70;
                return { ...m, dosisAjustada: `Ajustada para ${paciente.peso}kg / ${paciente.altura}cm: ${m.dosis}` };
            });

            recetas.push({
                id: getNextId('recetas'),
                pacienteId: paciente.id,
                enfermedad: r.nombre,
                fecha: new Date().toISOString(),
                peso: paciente.peso,
                altura: paciente.altura,
                medicinas: dosisAjustada,
                indicacionesGenerales: tg?.indicaciones || 'Seguir indicaciones médicas',
                probabilidad: r.probabilidad
            });
        }
    });

    Storage.set('recetas', recetas);
}

function mostrarResultados(resultados, paciente, tratamientos, medicinas) {
    const container = document.getElementById('resultados-content');
    document.getElementById('resultados-diagnostico').classList.remove('hidden');

    let html = `<p><strong>Paciente:</strong> ${paciente.nombres} ${paciente.apellidos} | Peso: ${paciente.peso}kg | Altura: ${paciente.altura}cm</p><br>`;

    resultados.forEach(r => {
        const probClass = r.probabilidad >= 60 ? 'prob-alta' : r.probabilidad >= 30 ? 'prob-media' : 'prob-baja';
        const badgeClass = r.probabilidad >= 60 ? 'danger' : r.probabilidad >= 30 ? 'warning' : 'success';
        const trat = tratamientos.find(t => t.id === r.tratamientoId);

        html += `<div class="resultado-item">
            <div class="resultado-header">
                <h4>🦠 ${r.nombre}</h4>
                <span class="badge badge-${badgeClass}">${r.probabilidad.toFixed(1)}% probabilidad</span>
            </div>
            <div class="probabilidad-bar"><div class="probabilidad-fill ${probClass}" style="width:${r.probabilidad}%"></div></div>
            <small>Puntaje: ${r.puntajeObtenido.toFixed(1)} / ${r.puntajeMaximo}</small>`;

        if (trat) {
            const meds = trat.medicinaIds.map(id => medicinas.find(m => m.id === id)).filter(Boolean);
            html += `<div class="tratamiento-asignado">
                <strong>💊 Tratamiento asignado:</strong> ${trat.descripcion}<br>
                <strong>Medicinas:</strong> ${meds.map(m => m.nombre + ' (' + m.dosis + ')').join(', ')}
            </div>`;
        }
        html += '</div>';
    });

    container.innerHTML = html;
}

function renderDiagnosticosHistorial() {
    const diagnosticos = Storage.get('diagnosticos') || [];
    const pacientes = Storage.get('pacientes') || [];
    const container = document.getElementById('tabla-diagnosticos');

    if (diagnosticos.length === 0) {
        container.innerHTML = emptyTable('Sin diagnósticos previos');
        return;
    }

    let html = '<table><thead><tr><th>Fecha</th><th>Paciente</th><th>Enfermedades Detectadas</th><th>Prob. Máxima</th></tr></thead><tbody>';
    diagnosticos.slice().reverse().forEach(d => {
        const pac = pacientes.find(p => p.id === d.pacienteId);
        const enfs = d.resultados.map(r => r.nombre).join(', ');
        const maxProb = Math.max(...d.resultados.map(r => r.probabilidad));
        html += `<tr>
            <td>${formatDateTime(d.fecha)}</td>
            <td>${pac ? pac.nombres + ' ' + pac.apellidos : 'N/A'}</td>
            <td>${enfs}</td>
            <td><span class="badge badge-${maxProb >= 60 ? 'danger' : 'warning'}">${maxProb.toFixed(1)}%</span></td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

// ========== TRATAMIENTOS (RF13-RF16) ==========
function renderTratamientos() {
    const tratamientos = Storage.get('tratamientos') || [];
    const enfermedades = Storage.get('enfermedades') || [];
    const medicinas = Storage.get('medicinas') || [];
    const tg = Storage.get('tratamientosGenerales') || [];
    const pacientes = Storage.get('pacientes') || [];

    document.getElementById('trat-enfermedad').innerHTML = enfermedades.map(e =>
        `<option value="${e.id}">${e.nombre}</option>`).join('');

    document.getElementById('trat-medicinas-check').innerHTML = medicinas.map(m =>
        `<label class="checkbox-item"><input type="checkbox" value="${m.id}"> ${m.nombre} (${m.dosis})</label>`
    ).join('');

    let html = '<table><thead><tr><th>Enfermedad</th><th>Descripción</th><th>Medicinas</th><th>Acciones</th></tr></thead><tbody>';
    tratamientos.forEach(t => {
        const enf = enfermedades.find(e => e.id === t.enfermedadId);
        const meds = t.medicinaIds.map(id => medicinas.find(m => m.id === id)?.nombre).filter(Boolean).join(', ');
        html += `<tr><td>${enf?.nombre || '-'}</td><td>${t.descripcion}</td><td>${meds}</td>
            <td><button class="btn-icon btn-delete" onclick="deleteTratamiento(${t.id})">🗑️</button></td></tr>`;
    });
    html += '</tbody></table>';
    document.getElementById('tabla-tratamientos').innerHTML = html;

    let htmlTg = '<table><thead><tr><th>Edad</th><th>Peso</th><th>Indicaciones</th><th>Acciones</th></tr></thead><tbody>';
    tg.forEach(t => {
        htmlTg += `<tr><td>${t.edadMin}-${t.edadMax} años</td><td>${t.pesoMin}-${t.pesoMax} kg</td>
            <td>${t.indicaciones}</td>
            <td><button class="btn-icon btn-delete" onclick="deleteTG(${t.id})">🗑️</button></td></tr>`;
    });
    htmlTg += '</tbody></table>';
    document.getElementById('tabla-tratamientos-generales').innerHTML = htmlTg;

    const selReceta = document.getElementById('receta-paciente');
    selReceta.innerHTML = '<option value="">Seleccionar...</option>' +
        pacientes.map(p => `<option value="${p.id}">${p.nombres} ${p.apellidos}</option>`).join('');
}

function saveTratamiento(e) {
    e.preventDefault();
    const tratamientos = Storage.get('tratamientos') || [];
    const medicinaIds = [...document.querySelectorAll('#trat-medicinas-check input:checked')].map(c => parseInt(c.value));

    tratamientos.push({
        id: getNextId('tratamientos'),
        enfermedadId: parseInt(document.getElementById('trat-enfermedad').value),
        descripcion: document.getElementById('trat-descripcion').value.trim(),
        medicinaIds
    });

    Storage.set('tratamientos', tratamientos);
    document.getElementById('form-tratamiento').classList.add('hidden');
    showToast('Tratamiento registrado');
    renderTratamientos();
}

function saveTratamientoGeneral(e) {
    e.preventDefault();
    const tg = Storage.get('tratamientosGenerales') || [];
    tg.push({
        id: getNextId('tg'),
        edadMin: parseInt(document.getElementById('tg-edad-min').value),
        edadMax: parseInt(document.getElementById('tg-edad-max').value),
        pesoMin: parseFloat(document.getElementById('tg-peso-min').value),
        pesoMax: parseFloat(document.getElementById('tg-peso-max').value),
        indicaciones: document.getElementById('tg-indicaciones').value.trim()
    });
    Storage.set('tratamientosGenerales', tg);
    document.getElementById('form-tratamiento-general').classList.add('hidden');
    showToast('Tratamiento general registrado');
    renderTratamientos();
}

function renderRecetasPaciente(pacienteId) {
    const container = document.getElementById('recetas-paciente');
    if (!pacienteId) { container.innerHTML = ''; return; }

    const recetas = (Storage.get('recetas') || []).filter(r => r.pacienteId === parseInt(pacienteId));
    if (recetas.length === 0) {
        container.innerHTML = emptyTable('No hay recetas para este paciente');
        return;
    }

    container.innerHTML = recetas.slice().reverse().map(r => `
        <div class="receta-card">
            <div class="receta-header">
                <h4>📋 Receta - ${r.enfermedad}</h4>
                <span class="badge badge-admin">${formatDateTime(r.fecha)}</span>
            </div>
            <div class="receta-body">
                <p><strong>Peso:</strong> ${r.peso} kg | <strong>Altura:</strong> ${r.altura} cm</p>
                <p><strong>Probabilidad:</strong> ${r.probabilidad.toFixed(1)}%</p>
                <div class="receta-medicinas">
                    <strong>Medicinas prescritas:</strong>
                    <ul>${r.medicinas.map(m => `<li>${m.nombre} - ${m.dosisAjustada || m.dosis}</li>`).join('')}</ul>
                </div>
                <p><em>${r.indicacionesGenerales}</em></p>
            </div>
        </div>
    `).join('');
}

function deleteTratamiento(id) {
    confirmDelete('¿Eliminar tratamiento?', () => {
        let t = Storage.get('tratamientos') || [];
        t = t.filter(x => x.id !== id);
        Storage.set('tratamientos', t);
        showToast('Tratamiento eliminado');
        renderTratamientos();
    });
}

function deleteTG(id) {
    confirmDelete('¿Eliminar tratamiento general?', () => {
        let tg = Storage.get('tratamientosGenerales') || [];
        tg = tg.filter(x => x.id !== id);
        Storage.set('tratamientosGenerales', tg);
        showToast('Eliminado');
        renderTratamientos();
    });
}

// ========== MEDICINAS (RF14) ==========
function renderMedicinas() {
    const medicinas = Storage.get('medicinas') || [];
    const container = document.getElementById('tabla-medicinas');

    let html = '<table><thead><tr><th>Nombre</th><th>Dosis</th><th>Descripción</th><th>Acciones</th></tr></thead><tbody>';
    medicinas.forEach(m => {
        html += `<tr><td><strong>${m.nombre}</strong></td><td>${m.dosis || '-'}</td><td>${m.descripcion || '-'}</td>
            <td class="table-actions">
                <button class="btn-icon btn-edit" onclick="editMedicina(${m.id})">✏️</button>
                <button class="btn-icon btn-delete" onclick="deleteMedicina(${m.id})">🗑️</button>
            </td></tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
}

function showMedicinaForm(med = null) {
    document.getElementById('form-medicina').classList.remove('hidden');
    document.getElementById('form-medicina-title').textContent = med ? 'Editar Medicina' : 'Registrar Medicina';
    document.getElementById('medicina-id').value = med?.id || '';
    document.getElementById('med-nombre-med').value = med?.nombre || '';
    document.getElementById('med-dosis').value = med?.dosis || '';
    document.getElementById('med-descripcion').value = med?.descripcion || '';
}

function saveMedicina(e) {
    e.preventDefault();
    const medicinas = Storage.get('medicinas') || [];
    const id = document.getElementById('medicina-id').value;
    const data = {
        nombre: document.getElementById('med-nombre-med').value.trim(),
        dosis: document.getElementById('med-dosis').value.trim(),
        descripcion: document.getElementById('med-descripcion').value.trim()
    };

    if (id) {
        const idx = medicinas.findIndex(m => m.id === parseInt(id));
        medicinas[idx] = { ...medicinas[idx], ...data };
    } else {
        medicinas.push({ id: getNextId('medicinas'), ...data });
    }

    Storage.set('medicinas', medicinas);
    document.getElementById('form-medicina').classList.add('hidden');
    showToast('Medicina guardada');
    renderMedicinas();
}

function editMedicina(id) {
    const m = (Storage.get('medicinas') || []).find(m => m.id === id);
    if (m) showMedicinaForm(m);
}

function deleteMedicina(id) {
    confirmDelete('¿Eliminar medicina?', () => {
        let medicinas = Storage.get('medicinas') || [];
        medicinas = medicinas.filter(m => m.id !== id);
        Storage.set('medicinas', medicinas);
        showToast('Medicina eliminada');
        renderMedicinas();
    });
}

// ========== HISTORIA CLÍNICA (RF17, RF18) ==========
function renderHistoria() {
    const pacientes = Storage.get('pacientes') || [];
    const sintomas = Storage.get('sintomas') || [];

    const opts = '<option value="">Seleccionar...</option>' +
        pacientes.map(p => `<option value="${p.id}">${p.nombres} ${p.apellidos}</option>`).join('');

    document.getElementById('historia-paciente').innerHTML = opts;
    document.getElementById('sp-paciente').innerHTML = opts;
    document.getElementById('sp-sintoma').innerHTML = sintomas.map(s =>
        `<option value="${s.id}">${s.nombre}</option>`).join('');
}

function renderHistoriaPaciente(pacienteId) {
    const container = document.getElementById('historia-content');
    if (!pacienteId) { container.innerHTML = ''; return; }

    const pac = (Storage.get('pacientes') || []).find(p => p.id === parseInt(pacienteId));
    const historias = (Storage.get('historiasClinicas') || []).filter(h => h.pacienteId === parseInt(pacienteId));
    const sintomasPac = (Storage.get('sintomasPacientes') || []).filter(s => s.pacienteId === parseInt(pacienteId));
    const sintomas = Storage.get('sintomas') || [];

    let html = `<div class="card" style="margin-top:16px">
        <div class="card-body">
            <h4>👤 ${pac.nombres} ${pac.apellidos}</h4>
            <p>DNI: ${pac.dni} | Edad: ${calcularEdad(pac.fechaNac)} años | Peso: ${pac.peso}kg | Altura: ${pac.altura}cm</p>
        </div>
    </div>`;

    html += '<h4 class="subsection-title">Síntomas Registrados</h4>';
    if (sintomasPac.length > 0) {
        html += '<table><thead><tr><th>Fecha</th><th>Síntoma</th><th>Valor</th></tr></thead><tbody>';
        sintomasPac.slice().reverse().forEach(sp => {
            const sin = sintomas.find(s => s.id === sp.sintomaId);
            html += `<tr><td>${formatDateTime(sp.fecha)}</td><td>${sin?.nombre || '-'}</td><td>${sp.valor}</td></tr>`;
        });
        html += '</tbody></table>';
    } else {
        html += '<p class="empty-state">Sin síntomas registrados</p>';
    }

    html += '<h4 class="subsection-title">Historial Clínico</h4><div class="historia-timeline">';
    if (historias.length > 0) {
        historias.slice().reverse().forEach(h => {
            html += `<div class="timeline-item">
                <div class="timeline-date">${formatDateTime(h.fecha)}</div>
                <div class="timeline-title">${h.tipo === 'diagnostico' ? '🔬 Diagnóstico' : '📝 Registro'}</div>
                <div class="timeline-desc">${h.descripcion}</div>
            </div>`;
        });
    } else {
        html += '<p class="empty-state">Sin registros clínicos</p>';
    }
    html += '</div>';

    container.innerHTML = html;
}

function saveSintomaPaciente(e) {
    e.preventDefault();
    const sintomasPac = Storage.get('sintomasPacientes') || [];
    sintomasPac.push({
        pacienteId: parseInt(document.getElementById('sp-paciente').value),
        sintomaId: parseInt(document.getElementById('sp-sintoma').value),
        valor: document.getElementById('sp-valor').value.trim(),
        fecha: new Date().toISOString()
    });
    Storage.set('sintomasPacientes', sintomasPac);

    const historias = Storage.get('historiasClinicas') || [];
    const sintoma = (Storage.get('sintomas') || []).find(s => s.id === parseInt(document.getElementById('sp-sintoma').value));
    historias.push({
        pacienteId: parseInt(document.getElementById('sp-paciente').value),
        fecha: new Date().toISOString(),
        tipo: 'sintoma',
        descripcion: `Síntoma registrado: ${sintoma?.nombre} = ${document.getElementById('sp-valor').value}`
    });
    Storage.set('historiasClinicas', historias);

    document.getElementById('sintomas-paciente-form').reset();
    showToast('Síntoma del paciente registrado');
    const pacId = document.getElementById('historia-paciente').value;
    if (pacId) renderHistoriaPaciente(pacId);
}

// ========== PERFIL (RF22) ==========
function renderPerfil() {
    if (!currentUser) return;
    document.getElementById('perfil-username').value = currentUser.username;
    document.getElementById('perfil-rol').value = currentUser.role === 'superadmin' ? 'Super Administrador' : 'Administrador';
    document.getElementById('perfil-nombre').value = currentUser.nombre || '';
    document.getElementById('perfil-email').value = currentUser.email || '';
    document.getElementById('perfil-password').value = '';
}

function savePerfil(e) {
    e.preventDefault();
    const users = Storage.get('users') || [];
    const idx = users.findIndex(u => u.id === currentUser.id);
    users[idx].nombre = document.getElementById('perfil-nombre').value.trim();
    users[idx].email = document.getElementById('perfil-email').value.trim();
    const newPass = document.getElementById('perfil-password').value;
    if (newPass) users[idx].password = newPass;

    Storage.set('users', users);
    currentUser = users[idx];
    Storage.set('session', currentUser);
    showToast('Perfil actualizado');
    updateUserDisplay();
}

function updateUserDisplay() {
    document.getElementById('user-display-name').textContent = currentUser.nombre || currentUser.username;
    const badge = document.getElementById('user-role-badge');
    badge.textContent = currentUser.role === 'superadmin' ? 'Super Admin' : 'Admin';
    badge.className = 'badge ' + (currentUser.role === 'superadmin' ? 'badge-superadmin' : 'badge-admin');
}

// ========== INICIALIZACIÓN ==========
function initApp() {
    updateUserDisplay();
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('es-PE', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    renderDashboard();
}

function setupEventListeners() {
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('btn-logout').addEventListener('click', handleLogout);

    document.getElementById('sidebar-nav').addEventListener('click', e => {
        e.preventDefault();
        const item = e.target.closest('.nav-item');
        if (item) navigateTo(item.dataset.section);
    });

    // Pacientes
    document.getElementById('btn-nuevo-paciente').addEventListener('click', () => showPacienteForm());
    document.getElementById('btn-cancelar-paciente').addEventListener('click', () => {
        document.getElementById('form-paciente').classList.add('hidden');
    });
    document.getElementById('paciente-form').addEventListener('submit', savePaciente);
    document.getElementById('search-paciente').addEventListener('input', renderPacientes);

    // Médicos
    document.getElementById('btn-nuevo-medico').addEventListener('click', () => showMedicoForm());
    document.getElementById('btn-cancelar-medico').addEventListener('click', () => {
        document.getElementById('form-medico').classList.add('hidden');
    });
    document.getElementById('medico-form').addEventListener('submit', saveMedico);

    // Síntomas
    document.getElementById('btn-nuevo-sintoma').addEventListener('click', () => showSintomaForm());
    document.getElementById('btn-cancelar-sintoma').addEventListener('click', () => {
        document.getElementById('form-sintoma').classList.add('hidden');
    });
    document.getElementById('sintoma-form').addEventListener('submit', saveSintoma);
    document.getElementById('sin-tipo').addEventListener('change', e => {
        document.getElementById('opciones-container').style.display = e.target.value === 'opciones' ? 'block' : 'none';
    });

    // Enfermedades
    document.getElementById('btn-nuevo-tipo').addEventListener('click', () => {
        document.getElementById('form-tipo-enfermedad').classList.remove('hidden');
    });
    document.getElementById('btn-cancelar-tipo').addEventListener('click', () => {
        document.getElementById('form-tipo-enfermedad').classList.add('hidden');
    });
    document.getElementById('tipo-enfermedad-form').addEventListener('submit', saveTipoEnfermedad);
    document.getElementById('btn-nueva-enfermedad').addEventListener('click', () => showEnfermedadForm());
    document.getElementById('btn-cancelar-enfermedad').addEventListener('click', () => {
        document.getElementById('form-enfermedad').classList.add('hidden');
    });
    document.getElementById('enfermedad-form').addEventListener('submit', saveEnfermedad);

    // Diagnóstico
    document.getElementById('diagnostico-form').addEventListener('submit', procesarDiagnostico);

    // Tratamientos
    document.getElementById('btn-nuevo-tratamiento').addEventListener('click', () => {
        document.getElementById('form-tratamiento').classList.remove('hidden');
        renderTratamientos();
    });
    document.getElementById('btn-cancelar-tratamiento').addEventListener('click', () => {
        document.getElementById('form-tratamiento').classList.add('hidden');
    });
    document.getElementById('tratamiento-form').addEventListener('submit', saveTratamiento);
    document.getElementById('btn-tratamiento-general').addEventListener('click', () => {
        document.getElementById('form-tratamiento-general').classList.remove('hidden');
    });
    document.getElementById('btn-cancelar-tg').addEventListener('click', () => {
        document.getElementById('form-tratamiento-general').classList.add('hidden');
    });
    document.getElementById('tratamiento-general-form').addEventListener('submit', saveTratamientoGeneral);
    document.getElementById('receta-paciente').addEventListener('change', e => renderRecetasPaciente(e.target.value));

    // Medicinas
    document.getElementById('btn-nueva-medicina').addEventListener('click', () => showMedicinaForm());
    document.getElementById('btn-cancelar-medicina').addEventListener('click', () => {
        document.getElementById('form-medicina').classList.add('hidden');
    });
    document.getElementById('medicina-form').addEventListener('submit', saveMedicina);

    // Historia
    document.getElementById('historia-paciente').addEventListener('change', e => renderHistoriaPaciente(e.target.value));
    document.getElementById('sintomas-paciente-form').addEventListener('submit', saveSintomaPaciente);

    // Perfil
    document.getElementById('perfil-form').addEventListener('submit', savePerfil);

    // Modal
    document.getElementById('modal-confirm').addEventListener('click', () => {
        document.getElementById('modal').classList.add('hidden');
        if (deleteCallback) { deleteCallback(); deleteCallback = null; }
    });
    document.getElementById('modal-cancel').addEventListener('click', () => {
        document.getElementById('modal').classList.add('hidden');
        deleteCallback = null;
    });
}

// ========== ARRANQUE ==========
document.addEventListener('DOMContentLoaded', () => {
    initDefaultData();
    setupEventListeners();

    const session = Storage.get('session');
    if (session) {
        currentUser = session;
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
        initApp();
    }
});
