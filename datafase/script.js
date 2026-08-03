/* ==========================================================
   DATAFEST · UNIVERSIDAD NACIONAL DEL ALTIPLANO PUNO
   Lógica del sistema de inscripción
   Todo el código está comentado para facilitar su
   explicación en una exposición universitaria.
   ========================================================== */

/* ----------------------------------------------------------
   1. PERSISTENCIA DE DATOS CON localStorage
   ----------------------------------------------------------
   localStorage solo guarda texto (strings), por eso el arreglo
   de participantes se convierte a texto con JSON.stringify()
   antes de guardarlo, y se vuelve a convertir en objeto con
   JSON.parse() cuando se lee. Así los datos sobreviven aunque
   se cierre el navegador, porque no dependen de la memoria
   de la página sino del disco del usuario.
------------------------------------------------------------- */
const CLAVE_ALMACENAMIENTO = "datafest_participantes";

/**
 * Lee el arreglo de participantes guardado en localStorage.
 * Si no existe nada todavía, se devuelve un arreglo vacío.
 */
function cargarParticipantes() {
  const datosGuardados = localStorage.getItem(CLAVE_ALMACENAMIENTO); // texto plano o null
  if (!datosGuardados) return [];
  try {
    return JSON.parse(datosGuardados); // texto -> objeto/arreglo JavaScript
  } catch (error) {
    console.error("No se pudo leer el almacenamiento local:", error);
    return [];
  }
}

/**
 * Guarda el arreglo de participantes completo en localStorage.
 * Se llama después de cada operación CRUD (crear, editar, eliminar).
 */
function guardarParticipantes(listaParticipantes) {
  localStorage.setItem(
    CLAVE_ALMACENAMIENTO,
    JSON.stringify(listaParticipantes) // objeto/arreglo -> texto plano
  );
}

// Estado en memoria: se carga una sola vez al iniciar la aplicación
let participantes = cargarParticipantes();

/* ----------------------------------------------------------
   2. REFERENCIAS A ELEMENTOS DEL DOM
------------------------------------------------------------- */
const formulario = document.getElementById("form-inscripcion");
const inputMatricula = document.getElementById("matricula");
const inputNombre = document.getElementById("nombre");
const selectSemestre = document.getElementById("semestre");
const inputGrupo = document.getElementById("grupo");
const inputProblema = document.getElementById("problema");
const inputFecha = document.getElementById("fecha");
const inputModoFormulario = document.getElementById("form-mode");
const inputMatriculaOriginal = document.getElementById("form-original-matricula");
const tituloFormulario = document.getElementById("form-title");
const botonEnviar = document.getElementById("btn-submit");
const botonCancelarEdicion = document.getElementById("btn-cancel-edit");
const mensajeFormulario = document.getElementById("form-feedback");

const cuerpoTabla = document.getElementById("tabla-body");
const estadoVacio = document.getElementById("empty-state");
const inputBusqueda = document.getElementById("search-input");

const statTotal = document.getElementById("stat-total");
const statGrupos = document.getElementById("stat-grupos");
const statSemestres = document.getElementById("stat-semestres");

const botonImprimirLista = document.getElementById("btn-print-list");
const fechaImpresionSpan = document.getElementById("print-date");

const botonesPestana = document.querySelectorAll(".tab-btn");
const panelesPestana = document.querySelectorAll(".tab-panel");

const contenedorToasts = document.getElementById("toast-container");

/* ----------------------------------------------------------
   3. UTILIDADES GENERALES
------------------------------------------------------------- */

/** Devuelve la fecha actual en formato dd/mm/aaaa. */
function obtenerFechaHoy() {
  const hoy = new Date();
  const dia = String(hoy.getDate()).padStart(2, "0");
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const anio = hoy.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

/** Quita tildes para que la búsqueda funcione sin importar acentos. */
function normalizarTexto(texto) {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Muestra una notificación flotante (toast) en la esquina inferior. */
function mostrarToast(mensaje, tipo = "ok") {
  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.textContent = mensaje;
  contenedorToasts.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}

/* ----------------------------------------------------------
   4. NAVEGACIÓN ENTRE PESTAÑAS
------------------------------------------------------------- */
botonesPestana.forEach((boton) => {
  boton.addEventListener("click", () => cambiarPestana(boton.dataset.tab));
});

function cambiarPestana(idPestana) {
  botonesPestana.forEach((b) => b.classList.toggle("active", b.dataset.tab === idPestana));
  panelesPestana.forEach((panel) =>
    panel.classList.toggle("active", panel.id === `panel-${idPestana}`)
  );
}

/* ----------------------------------------------------------
   5. VALIDACIONES DEL FORMULARIO
   ----------------------------------------------------------
   Cada campo se valida por separado para poder resaltar
   exactamente el campo incorrecto y mostrar un mensaje
   claro junto a él.
------------------------------------------------------------- */

/** Marca un campo como inválido y escribe el mensaje de error. */
function marcarError(idCampo, mensaje) {
  const campo = document.getElementById(idCampo).closest(".field");
  const spanError = document.getElementById(`error-${idCampo}`);
  campo.classList.add("invalid");
  spanError.textContent = mensaje;
}

/** Limpia el estado de error de un campo. */
function limpiarError(idCampo) {
  const campo = document.getElementById(idCampo).closest(".field");
  const spanError = document.getElementById(`error-${idCampo}`);
  campo.classList.remove("invalid");
  spanError.textContent = "";
}

function limpiarTodosLosErrores() {
  ["matricula", "nombre", "semestre", "grupo", "problema"].forEach(limpiarError);
}

/**
 * Valida todos los campos del formulario.
 * Devuelve true si todo es válido; false si hay al menos un error.
 * Mientras valida, va marcando visualmente cada campo incorrecto.
 */
function validarFormulario() {
  limpiarTodosLosErrores();
  let esValido = true;

  const matricula = inputMatricula.value.trim();
  const nombre = inputNombre.value.trim();
  const semestre = selectSemestre.value;
  const grupo = inputGrupo.value.trim();
  const problema = inputProblema.value.trim();

  // --- Código de matrícula: obligatorio, solo números, exactamente 6 dígitos ---
  if (!matricula) {
    marcarError("matricula", "El código de matrícula es obligatorio.");
    esValido = false;
  } else if (!/^\d+$/.test(matricula)) {
    marcarError("matricula", "La matrícula solo debe contener números.");
    esValido = false;
  } else if (matricula.length !== 6) {
    marcarError("matricula", "La matrícula debe tener exactamente 6 dígitos.");
    esValido = false;
  } else {
    // --- No permitir matrículas repetidas ---
    const modo = inputModoFormulario.value;
    const matriculaOriginal = inputMatriculaOriginal.value;
    const yaExiste = participantes.some((p) => {
      if (modo === "editar" && p.matricula === matriculaOriginal) return false; // ignora el propio registro
      return p.matricula === matricula;
    });
    if (yaExiste) {
      marcarError("matricula", "Ya existe un participante con esta matrícula.");
      esValido = false;
    }
  }

  // --- Apellidos y nombres: obligatorio ---
  if (!nombre) {
    marcarError("nombre", "Los apellidos y nombres son obligatorios.");
    esValido = false;
  } else if (nombre.length < 4) {
    marcarError("nombre", "Ingresa el nombre completo del participante.");
    esValido = false;
  }

  // --- Semestre académico: obligatorio (selector) ---
  if (!semestre) {
    marcarError("semestre", "Selecciona el semestre académico.");
    esValido = false;
  }

  // --- Nombre del grupo: obligatorio ---
  if (!grupo) {
    marcarError("grupo", "El nombre del grupo es obligatorio.");
    esValido = false;
  }

  // --- Título del problema/desafío: obligatorio ---
  if (!problema) {
    marcarError("problema", "Describe el problema o desafío que resolverá el equipo.");
    esValido = false;
  } else if (problema.length < 8) {
    marcarError("problema", "Describe el problema con un poco más de detalle.");
    esValido = false;
  }

  return esValido;
}

/* Mientras el usuario escribe, se limpia el error de ese campo
   para dar una respuesta inmediata y amigable. */
[inputMatricula, inputNombre, selectSemestre, inputGrupo, inputProblema].forEach((campo) => {
  campo.addEventListener("input", () => limpiarError(campo.id));
});

// El campo de matrícula solo acepta números mientras se escribe
inputMatricula.addEventListener("input", () => {
  inputMatricula.value = inputMatricula.value.replace(/\D/g, "").slice(0, 6);
});

/* ----------------------------------------------------------
   6. CRUD — CREAR Y EDITAR (alta y modificación de registros)
------------------------------------------------------------- */

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // evita que el formulario recargue la página

  if (!validarFormulario()) {
    mensajeFormulario.textContent = "Revisa los campos resaltados en rojo.";
    mensajeFormulario.className = "form-feedback error";
    return;
  }

  const modo = inputModoFormulario.value; // "crear" o "editar"

  if (modo === "crear") {
    // --- Crear un nuevo registro ---
    const nuevoParticipante = {
      matricula: inputMatricula.value.trim(),
      nombre: inputNombre.value.trim(),
      semestre: selectSemestre.value,
      problema: inputProblema.value.trim(),
      grupo: inputGrupo.value.trim(),
      fecha: obtenerFechaHoy(), // se genera automáticamente, no editable
    };
    participantes.push(nuevoParticipante);
    guardarParticipantes(participantes);
    mostrarToast(`Participante ${nuevoParticipante.nombre} registrado correctamente.`, "ok");
  } else {
    // --- Editar un registro existente ---
    const matriculaOriginal = inputMatriculaOriginal.value;
    const indice = participantes.findIndex((p) => p.matricula === matriculaOriginal);
    if (indice !== -1) {
      participantes[indice] = {
        ...participantes[indice], // conserva la fecha de inscripción original
        matricula: inputMatricula.value.trim(),
        nombre: inputNombre.value.trim(),
        semestre: selectSemestre.value,
        problema: inputProblema.value.trim(),
        grupo: inputGrupo.value.trim(),
      };
      guardarParticipantes(participantes);
      mostrarToast("Los datos del participante se actualizaron correctamente.", "ok");
    }
  }

  finalizarEdicion();
  renderizarTodo();
});

/** Vuelve a colocar el formulario en modo "crear". */
function finalizarEdicion() {
  formulario.reset();
  inputFecha.value = obtenerFechaHoy(); // vista previa de la fecha que se asignará
  inputModoFormulario.value = "crear";
  inputMatriculaOriginal.value = "";
  tituloFormulario.textContent = "Registrar participante";
  botonEnviar.textContent = "Registrar participante";
  botonCancelarEdicion.hidden = true;
  limpiarTodosLosErrores();
  mensajeFormulario.textContent = "";
  mensajeFormulario.className = "form-feedback";
}

botonCancelarEdicion.addEventListener("click", finalizarEdicion);

/** Carga los datos de un participante en el formulario para editarlo. */
function editarParticipante(matricula) {
  const participante = participantes.find((p) => p.matricula === matricula);
  if (!participante) return;

  inputMatricula.value = participante.matricula;
  inputNombre.value = participante.nombre;
  selectSemestre.value = participante.semestre;
  inputGrupo.value = participante.grupo;
  inputProblema.value = participante.problema;
  inputFecha.value = participante.fecha;

  inputModoFormulario.value = "editar";
  inputMatriculaOriginal.value = participante.matricula;
  tituloFormulario.textContent = `Editar participante — ${participante.nombre}`;
  botonEnviar.textContent = "Guardar cambios";
  botonCancelarEdicion.hidden = false;
  limpiarTodosLosErrores();

  cambiarPestana("registro");
  formulario.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ----------------------------------------------------------
   7. CRUD — ELIMINAR
------------------------------------------------------------- */
function eliminarParticipante(matricula) {
  const participante = participantes.find((p) => p.matricula === matricula);
  if (!participante) return;

  const confirmado = confirm(
    `¿Eliminar el registro de ${participante.nombre} (matrícula ${matricula})? Esta acción no se puede deshacer.`
  );
  if (!confirmado) return;

  participantes = participantes.filter((p) => p.matricula !== matricula);
  guardarParticipantes(participantes);
  mostrarToast("Participante eliminado.", "error");

  // Si se estaba editando justo ese registro, se limpia el formulario
  if (inputMatriculaOriginal.value === matricula) finalizarEdicion();

  renderizarTodo();
}

/* ----------------------------------------------------------
   8. CRUD — BUSCAR (filtro dinámico)
   ----------------------------------------------------------
   La búsqueda se ejecuta en cada pulsación de tecla y filtra
   por matrícula, apellidos y nombres, o nombre del grupo,
   sin diferenciar mayúsculas/minúsculas ni tildes.
------------------------------------------------------------- */
function filtrarParticipantes(termino) {
  const consulta = normalizarTexto(termino);
  if (!consulta) return participantes;

  return participantes.filter((p) => {
    return (
      normalizarTexto(p.matricula).includes(consulta) ||
      normalizarTexto(p.nombre).includes(consulta) ||
      normalizarTexto(p.grupo).includes(consulta)
    );
  });
}

inputBusqueda.addEventListener("input", () => {
  renderizarTabla(filtrarParticipantes(inputBusqueda.value));
});

/* ----------------------------------------------------------
   9. CRUD — VISUALIZAR (renderizado de la tabla)
------------------------------------------------------------- */
function renderizarTabla(lista) {
  cuerpoTabla.innerHTML = "";

  if (lista.length === 0) {
    estadoVacio.hidden = false;
    estadoVacio.textContent =
      participantes.length === 0
        ? "Aún no hay participantes registrados. Usa la pestaña «Inscripción» para añadir el primero."
        : "No se encontraron participantes con ese criterio de búsqueda.";
    return;
  }
  estadoVacio.hidden = true;

  lista.forEach((p) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td><strong>${escaparHTML(p.matricula)}</strong></td>
      <td>${escaparHTML(p.nombre)}</td>
      <td><span class="pill-semestre">${escaparHTML(p.semestre)}</span></td>
      <td class="celda-problema">${escaparHTML(p.problema)}</td>
      <td>${escaparHTML(p.grupo)}</td>
      <td>${escaparHTML(p.fecha)}</td>
      <td class="no-print">
        <div class="acciones-celda">
          <button class="btn btn-ghost btn-sm" data-accion="editar" data-matricula="${p.matricula}">✎ Editar</button>
          <button class="btn btn-ghost btn-sm" data-accion="eliminar" data-matricula="${p.matricula}">🗑 Eliminar</button>
          <button class="btn btn-outline btn-sm" data-accion="ver" data-matricula="${p.matricula}">📄 Ver certificado</button>
          <button class="btn btn-primary btn-sm" data-accion="descargar" data-matricula="${p.matricula}">⬇ Descargar</button>
        </div>
      </td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

/** Evita inyección de HTML al mostrar datos escritos por el usuario. */
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

// Delegación de eventos: un solo listener atiende todos los botones de la tabla
cuerpoTabla.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const { accion, matricula } = boton.dataset;

  if (accion === "editar") editarParticipante(matricula);
  if (accion === "eliminar") eliminarParticipante(matricula);
  if (accion === "ver") abrirCertificado(matricula, false);
  if (accion === "descargar") abrirCertificado(matricula, true);
});

/* ----------------------------------------------------------
   10. ESTADÍSTICAS DEL SISTEMA
   ----------------------------------------------------------
   Se recalculan cada vez que cambia la lista de participantes:
   total de inscritos, grupos distintos y semestres distintos.
------------------------------------------------------------- */
function actualizarEstadisticas() {
  statTotal.textContent = participantes.length;

  const gruposUnicos = new Set(participantes.map((p) => normalizarTexto(p.grupo)));
  statGrupos.textContent = gruposUnicos.size;

  const semestresUnicos = new Set(participantes.map((p) => p.semestre));
  statSemestres.textContent = semestresUnicos.size;
}

/** Vuelve a pintar tabla + estadísticas, respetando el filtro de búsqueda activo. */
function renderizarTodo() {
  renderizarTabla(filtrarParticipantes(inputBusqueda.value));
  actualizarEstadisticas();
}

/* ----------------------------------------------------------
   11. IMPRESIÓN DE LA LISTA DE INSCRITOS
   ----------------------------------------------------------
   Se actualiza la fecha de impresión y se llama a window.print().
   Las reglas @media print del archivo styles.css se encargan
   de ocultar el formulario, los botones y el buscador, dejando
   visibles solo el encabezado institucional y la tabla.
------------------------------------------------------------- */
botonImprimirLista.addEventListener("click", () => {
  const ahora = new Date();
  fechaImpresionSpan.textContent = `Fecha de impresión: ${obtenerFechaHoy()} — ${ahora
    .toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}`;
  window.print();
});

/* ----------------------------------------------------------
   12. GENERACIÓN DE CERTIFICADOS INDIVIDUALES
   ----------------------------------------------------------
   El certificado se construye como un documento HTML
   independiente (con su propio CSS) y se abre en una ventana
   nueva lista para imprimir, tal como pide el requerimiento.
   "Ver certificado" solo lo muestra; "Descargar" además
   dispara el diálogo de impresión, donde el usuario puede
   elegir "Guardar como PDF".
------------------------------------------------------------- */
function abrirCertificado(matricula, dispararImpresion) {
  const participante = participantes.find((p) => p.matricula === matricula);
  if (!participante) return;

  const ventanaCertificado = window.open("", "_blank", "width=1100,height=780");
  if (!ventanaCertificado) {
    mostrarToast("El navegador bloqueó la ventana emergente. Habilítala para ver el certificado.", "error");
    return;
  }

  ventanaCertificado.document.write(construirHTMLCertificado(participante));
  ventanaCertificado.document.close();

  if (dispararImpresion) {
    ventanaCertificado.onload = () => {
      ventanaCertificado.focus();
      ventanaCertificado.print();
    };
  }
}

/** Devuelve el documento HTML completo del certificado para un participante. */
function construirHTMLCertificado(p) {
  const fechaEmision = obtenerFechaHoy();

  // El sello institucional se construye únicamente con CSS (sin imágenes externas)
  return `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Certificado DATAFEST — ${escaparHTML(p.nombre)}</title>
<style>
  @page { size: landscape; margin: 0; }
  *{box-sizing:border-box;}
  body{
    margin:0;
    font-family:'Times New Roman', Georgia, serif;
    background:#eef2f7;
    display:flex;
    align-items:center;
    justify-content:center;
    min-height:100vh;
  }
  .toolbar{
    position:fixed; top:0; left:0; right:0;
    background:#0b2545; color:#fff;
    display:flex; justify-content:center; gap:12px;
    padding:12px; font-family:Arial, sans-serif;
  }
  .toolbar button{
    background:#c9a227; color:#0b2545; border:none;
    padding:9px 18px; border-radius:6px; font-weight:700;
    cursor:pointer; font-size:.9rem;
  }
  .toolbar button:hover{background:#e6c659;}
  .hoja{
    width:1100px;
    height:778px;
    background:#ffffff;
    position:relative;
    margin:70px auto 30px;
    padding:26px;
    box-shadow:0 12px 40px rgba(11,37,69,.25);
  }
  .marco-externo{
    position:absolute; inset:26px;
    border:3px solid #0b2545;
    padding:10px;
  }
  .marco-interno{
    height:100%;
    border:1.5px solid #c9a227;
    padding:38px 56px;
    display:flex;
    flex-direction:column;
    align-items:center;
    text-align:center;
    position:relative;
  }
  .esquina{
    position:absolute; width:34px; height:34px;
    border:3px solid #c9a227;
  }
  .esquina.tl{top:-3px;left:-3px;border-right:none;border-bottom:none;}
  .esquina.tr{top:-3px;right:-3px;border-left:none;border-bottom:none;}
  .esquina.bl{bottom:-3px;left:-3px;border-right:none;border-top:none;}
  .esquina.br{bottom:-3px;right:-3px;border-left:none;border-top:none;}

  .institucion p{margin:1px 0;letter-spacing:.03em;}
  .institucion .linea1{font-size:.95rem;font-weight:700;color:#0b2545;}
  .institucion .linea2{font-size:.8rem;color:#1d4e89;}
  .institucion .linea3{font-size:.78rem;color:#5b6573;margin-top:2px;}

  h1.titulo{
    font-size:2.6rem;
    color:#0b2545;
    margin:18px 0 2px;
    letter-spacing:.06em;
    font-weight:700;
  }
  .linea-decorativa{width:120px;height:3px;background:#c9a227;margin:6px auto 18px;}

  .texto-certifica{
    max-width:760px;
    font-size:.95rem;
    color:#374151;
    margin:0 auto 14px;
  }

  .nombre-participante{
    font-size:2.1rem;
    color:#13315c;
    font-weight:700;
    font-style:italic;
    margin:6px 0 16px;
    border-bottom:1.5px solid #c9a227;
    padding-bottom:8px;
    display:inline-block;
  }

  .datos-grid{
    display:flex; justify-content:center; gap:36px;
    flex-wrap:wrap; margin-bottom:16px;
    font-size:.84rem; color:#1f2937;
  }
  .datos-grid div span.etq{display:block;font-size:.7rem;text-transform:uppercase;color:#5b6573;letter-spacing:.04em;}
  .datos-grid div span.val{font-weight:700;color:#0b2545;}

  .texto-reconocimiento{
    max-width:780px;
    font-size:.88rem;
    color:#374151;
    margin:0 auto 18px;
    line-height:1.5;
  }

  .pie-certificado{
    width:100%;
    display:flex;
    justify-content:space-between;
    align-items:flex-end;
    margin-top:auto;
    padding-top:10px;
  }
  .firma{text-align:center;width:280px;}
  .firma .linea-firma{border-top:1.2px solid #0b2545;margin-bottom:6px;padding-top:4px;}
  .firma .nombre-firmante{font-weight:700;font-size:.82rem;color:#0b2545;}
  .firma .cargo-firmante{font-size:.74rem;color:#5b6573;}

  /* Sello institucional construido completamente con CSS */
  .sello{
    width:108px;height:108px;border-radius:50%;
    background:
      radial-gradient(circle at 50% 50%, #ffffff 0 38%, #f3e6c2 39% 41%, #ffffff 42% 100%);
    border:3px double #c9a227;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    color:#0b2545;
    box-shadow:0 4px 10px rgba(11,37,69,.25);
    transform:rotate(-6deg);
    flex-shrink:0;
  }
  .sello .estrellas{font-size:.6rem;color:#c9a227;letter-spacing:2px;}
  .sello .sello-texto1{font-size:.52rem;font-weight:700;letter-spacing:.06em;margin-top:2px;}
  .sello .sello-texto2{font-size:.62rem;font-weight:700;margin-top:1px;}
  .sello .sello-texto3{font-size:.5rem;color:#5b6573;margin-top:1px;}

  .lugar-fecha{font-size:.78rem;color:#5b6573;margin-top:10px;}

  @media print{
    .toolbar{display:none;}
    body{background:#fff;}
    .hoja{margin:0 auto;box-shadow:none;}
  }
</style>
</head>
<body>
  <div class="toolbar">
    <button onclick="window.print()">🖨 Imprimir certificado</button>
    <button onclick="window.close()">Cerrar</button>
  </div>

  <div class="hoja">
    <div class="marco-externo">
      <div class="marco-interno">
        <span class="esquina tl"></span>
        <span class="esquina tr"></span>
        <span class="esquina bl"></span>
        <span class="esquina br"></span>

        <div class="institucion">
          <p class="linea1">UNIVERSIDAD NACIONAL DEL ALTIPLANO PUNO</p>
          <p class="linea2">FACULTAD DE INGENIERÍA ESTADÍSTICA E INFORMÁTICA</p>
          <p class="linea3">DATAFEST</p>
        </div>

        <h1 class="titulo">CERTIFICADO</h1>
        <div class="linea-decorativa"></div>

        <p class="texto-certifica">
          La Facultad de Ingeniería Estadística e Informática de la Universidad Nacional
          del Altiplano Puno certifica que:
        </p>

        <div class="nombre-participante">${escaparHTML(p.nombre)}</div>

        <div class="datos-grid">
          <div><span class="etq">Código de matrícula</span><span class="val">${escaparHTML(p.matricula)}</span></div>
          <div><span class="etq">Semestre</span><span class="val">${escaparHTML(p.semestre)}</span></div>
          <div><span class="etq">Grupo</span><span class="val">${escaparHTML(p.grupo)}</span></div>
          <div><span class="etq">Problema / Desafío</span><span class="val">${escaparHTML(p.problema)}</span></div>
        </div>

        <p class="texto-reconocimiento">
          Ha participado satisfactoriamente en DATAFEST, demostrando habilidades en
          análisis de datos, estadística, visualización de información y resolución
          de problemas mediante herramientas de ciencia de datos.
        </p>

        <div class="pie-certificado">
          <div class="firma">
            <div class="linea-firma"></div>
            <p class="nombre-firmante">Dr. Carlos Alberto Huanca Quispe</p>
            <p class="cargo-firmante">Director General DATAFEST</p>
          </div>

          <div class="sello">
            <span class="estrellas">★ ★ ★</span>
            <span class="sello-texto1">UNA PUNO</span>
            <span class="sello-texto2">DATAFEST</span>
            <span class="sello-texto3">OFICIAL</span>
          </div>

          <div class="firma">
            <div class="linea-firma"></div>
            <p class="nombre-firmante">Dra. María Elena Flores Condori</p>
            <p class="cargo-firmante">Decana de la Facultad de Ingeniería Estadística e Informática</p>
          </div>
        </div>

        <p class="lugar-fecha">Puno – Perú · Fecha de emisión: ${fechaEmision}</p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/* ----------------------------------------------------------
   13. INICIO DE LA APLICACIÓN
------------------------------------------------------------- */
inputFecha.value = obtenerFechaHoy(); // vista previa de la fecha al cargar la página
renderizarTodo();