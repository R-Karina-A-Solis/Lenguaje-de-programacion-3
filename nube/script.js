/* =====================================================================
   DATAFEST 2026 — Universidad Nacional del Altiplano
   script.js — Lógica completa del sistema (Vanilla JS)

   Estructura del archivo:
     1. Configuración de Supabase
     2. Estado global de la aplicación
     3. Referencias al DOM
     4. Utilidades (toasts, overlay, formato de fecha, reloj)
     5. Carga y render de participantes (tabla)
     6. Validación y registro de participantes (formulario)
     7. Búsqueda y ordenamiento de la tabla
     8. Generación de Reporte PDF general (jsPDF + autoTable)
     9. Generación de Certificado PDF individual (jsPDF)
     10. Inicialización de eventos
   ===================================================================== */

/* =====================================================================
   1. CONFIGURACIÓN DE SUPABASE
   -----------------------------------------------------------------
   ⚠️ IMPORTANTE: reemplaza estos dos valores con los de tu proyecto.
   Los obtienes en: Supabase → Project Settings → API
   ===================================================================== */
const SUPABASE_URL = "https://xulddahxnfeclqczuinc.supabase.co"; // <-- Reemplazar
const SUPABASE_ANON_KEY = "sb_publishable_2QtTh6vpXIECZISAVW9sRQ_4rEW8b_Z";          // <-- Reemplazar

// Cliente de Supabase (usa la librería cargada vía CDN en index.html)
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Nombre de la tabla en la base de datos
const TABLA = "participantes";

/* =====================================================================
   2. ESTADO GLOBAL DE LA APLICACIÓN
   ===================================================================== */
const estado = {
  participantes: [],     // copia local de todos los registros traídos de Supabase
  filtroTexto: "",        // texto actual del buscador
  ordenColumna: "fecha_registro", // columna por la que se ordena
  ordenDireccion: "desc", // "asc" | "desc"
  cargando: false,
};

/* =====================================================================
   3. REFERENCIAS AL DOM
   ===================================================================== */
const dom = {
  form: document.getElementById("formRegistro"),
  inputCodigo: document.getElementById("codigoEstudiante"),
  inputNombres: document.getElementById("apellidosNombres"),
  selectSemestre: document.getElementById("semestre"),
  inputGrupo: document.getElementById("grupo"),
  btnRegistrar: document.getElementById("btnRegistrar"),

  errorCodigo: document.getElementById("errorCodigo"),
  errorNombres: document.getElementById("errorNombres"),
  errorSemestre: document.getElementById("errorSemestre"),
  errorGrupo: document.getElementById("errorGrupo"),

  buscador: document.getElementById("buscador"),
  btnActualizar: document.getElementById("btnActualizar"),
  btnReportePDF: document.getElementById("btnReportePDF"),

  tablaBody: document.getElementById("tablaBody"),
  estadoVacio: document.getElementById("estadoVacio"),
  estadoCargando: document.getElementById("estadoCargando"),
  contadorParticipantes: document.getElementById("contadorParticipantes"),

  statTotal: document.getElementById("statTotal"),
  statGrupos: document.getElementById("statGrupos"),
  statSemestres: document.getElementById("statSemestres"),
  statUltimo: document.getElementById("statUltimo"),

  toastContainer: document.getElementById("toastContainer"),
  overlay: document.getElementById("overlayProceso"),
  overlayTexto: document.getElementById("overlayTexto"),

  relojFecha: document.getElementById("relojFecha"),
  relojHora: document.getElementById("relojHora"),

  theadSortable: document.querySelectorAll("thead th[data-sort]"),
};

/* =====================================================================
   4. UTILIDADES GENERALES
   ===================================================================== */

/**
 * Muestra una notificación tipo "toast" en la esquina superior derecha.
 * @param {string} mensaje - Texto a mostrar.
 * @param {"success"|"error"|"info"} tipo - Estilo visual del toast.
 * @param {string} [titulo] - Título corto en negrita (opcional).
 */
function mostrarToast(mensaje, tipo = "info", titulo = "") {
  const toast = document.createElement("div");
  toast.className = `toast toast--${tipo}`;
  toast.innerHTML = `
    <div>
      ${titulo ? `<strong>${titulo}</strong>` : ""}
      <span>${mensaje}</span>
    </div>
  `;
  dom.toastContainer.appendChild(toast);

  // Se autodestruye después de 4.2 segundos con animación de salida
  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 250);
  }, 4200);
}

/** Muestra/oculta el overlay de proceso (usado al generar PDFs). */
function mostrarOverlay(texto = "Generando documento…") {
  dom.overlayTexto.textContent = texto;
  dom.overlay.hidden = false;
}
function ocultarOverlay() {
  dom.overlay.hidden = true;
}

/** Formatea una fecha ISO a formato corto legible (dd/mm/aaaa). */
function formatoFechaCorta(fechaIso) {
  const f = new Date(fechaIso);
  return f.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** Formatea una fecha ISO a formato largo en español (para PDFs). */
function formatoFechaLarga(fecha = new Date()) {
  return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
}

/** Formatea la hora actual en formato HH:MM:SS (para PDFs y reloj). */
function formatoHora(fecha = new Date()) {
  return fecha.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

/** Reloj en vivo dentro del encabezado. */
function actualizarReloj() {
  const ahora = new Date();
  dom.relojFecha.textContent = formatoFechaLarga(ahora);
  dom.relojHora.textContent = formatoHora(ahora);
}

/** Genera el código de certificado único a partir del id del registro. Ej: CERT-2026-0001 */
function generarNumeroCertificado(id) {
  return `CERT-2026-${String(id).padStart(4, "0")}`;
}

/** Normaliza texto (minúsculas + sin tildes) para búsquedas más permisivas. */
function normalizarTexto(texto) {
  return texto
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/* =====================================================================
   5. CARGA Y RENDER DE PARTICIPANTES
   ===================================================================== */

/**
 * Trae todos los participantes desde Supabase y refresca la tabla.
 */
async function cargarParticipantes() {
  estado.cargando = true;
  dom.estadoCargando.classList.add("is-active");
  dom.estadoVacio.hidden = true;

  try {
    const { data, error } = await supabaseClient
      .from(TABLA)
      .select("*")
      .order("fecha_registro", { ascending: false });

    if (error) throw error;

    estado.participantes = data || [];
    renderTabla();
    actualizarEstadisticas();
  } catch (err) {
    console.error("Error al cargar participantes:", err);
    mostrarToast(
      "No se pudo conectar con la base de datos. Verifica la URL y la API Key de Supabase en script.js.",
      "error",
      "Error de conexión"
    );
  } finally {
    estado.cargando = false;
    dom.estadoCargando.classList.remove("is-active");
  }
}

/**
 * Aplica el filtro de búsqueda + el ordenamiento actual sobre estado.participantes
 * y devuelve el arreglo resultante (sin mutar el original).
 */
function obtenerParticipantesFiltrados() {
  let lista = [...estado.participantes];

  // --- Filtro de búsqueda ---
  if (estado.filtroTexto.trim() !== "") {
    const q = normalizarTexto(estado.filtroTexto);
    lista = lista.filter((p) =>
      normalizarTexto(p.codigo_estudiante).includes(q) ||
      normalizarTexto(p.apellidos_nombres).includes(q) ||
      normalizarTexto(p.grupo).includes(q) ||
      normalizarTexto(p.semestre).includes(q)
    );
  }

  // --- Ordenamiento ---
  const col = estado.ordenColumna;
  const dir = estado.ordenDireccion === "asc" ? 1 : -1;

  lista.sort((a, b) => {
    let valA = a[col];
    let valB = b[col];

    if (col === "fecha_registro") {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    } else {
      valA = normalizarTexto(valA ?? "");
      valB = normalizarTexto(valB ?? "");
    }

    if (valA < valB) return -1 * dir;
    if (valA > valB) return 1 * dir;
    return 0;
  });

  return lista;
}

/**
 * Dibuja las filas de la tabla en base al estado actual (filtro + orden).
 */
function renderTabla() {
  const lista = obtenerParticipantesFiltrados();

  dom.tablaBody.innerHTML = "";

  if (lista.length === 0) {
    dom.estadoVacio.hidden = false;
    dom.estadoVacio.querySelector("p").textContent =
      estado.filtroTexto.trim() !== ""
        ? "No se encontraron participantes con ese criterio de búsqueda."
        : "Aún no hay participantes registrados.";
  } else {
    dom.estadoVacio.hidden = true;
  }

  lista.forEach((p, index) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td class="cell-center">${index + 1}</td>
      <td class="codigo-mono">${escaparHtml(p.codigo_estudiante)}</td>
      <td>${escaparHtml(p.apellidos_nombres)}</td>
      <td class="cell-center">${escaparHtml(p.semestre)}</td>
      <td><span class="badge-grupo">${escaparHtml(p.grupo)}</span></td>
      <td>${formatoFechaCorta(p.fecha_registro)}</td>
      <td class="cell-center">
        <button class="btn btn-cert" data-id="${p.id}" title="Generar certificado PDF">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M8.5 13 7 22l5-2 5 2-1.5-9"/></svg>
          Certificado
        </button>
      </td>
    `;
    dom.tablaBody.appendChild(fila);
  });

  // Actualiza el contador (considerando si hay un filtro activo)
  const totalReal = estado.participantes.length;
  dom.contadorParticipantes.textContent =
    estado.filtroTexto.trim() !== ""
      ? `${lista.length} de ${totalReal} participantes (filtrado)`
      : `${totalReal} participante${totalReal === 1 ? "" : "s"} registrado${totalReal === 1 ? "" : "s"}`;

  // Actualiza los indicadores visuales de ordenamiento en las cabeceras
  dom.theadSortable.forEach((th) => {
    th.classList.remove("th-sorted");
    const icono = th.querySelector(".sort-icon");
    if (icono) icono.remove();
    if (th.dataset.sort === estado.ordenColumna) {
      const span = document.createElement("span");
      span.className = "sort-icon";
      span.textContent = estado.ordenDireccion === "asc" ? "▲" : "▼";
      th.appendChild(span);
    }
  });

  // Conecta los botones de "Certificado" recién creados
  dom.tablaBody.querySelectorAll(".btn-cert").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const participante = estado.participantes.find((p) => p.id === id);
      if (participante) generarCertificadoPDF(participante);
    });
  });
}

/** Evita inyección de HTML simple al insertar texto dinámico en la tabla. */
function escaparHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

/** Recalcula las tarjetas de estadísticas superiores. */
function actualizarEstadisticas() {
  const lista = estado.participantes;
  dom.statTotal.textContent = lista.length;

  const gruposUnicos = new Set(lista.map((p) => normalizarTexto(p.grupo)));
  dom.statGrupos.textContent = gruposUnicos.size;

  const semestresUnicos = new Set(lista.map((p) => p.semestre));
  dom.statSemestres.textContent = semestresUnicos.size;

  if (lista.length > 0) {
    const masReciente = [...lista].sort(
      (a, b) => new Date(b.fecha_registro) - new Date(a.fecha_registro)
    )[0];
    dom.statUltimo.textContent = formatoFechaCorta(masReciente.fecha_registro);
  } else {
    dom.statUltimo.textContent = "—";
  }
}

/* =====================================================================
   6. VALIDACIÓN Y REGISTRO DE PARTICIPANTES
   ===================================================================== */

/** Limpia los mensajes de error y estilos de error del formulario. */
function limpiarErroresFormulario() {
  [dom.inputCodigo, dom.inputNombres, dom.selectSemestre, dom.inputGrupo].forEach((el) =>
    el.classList.remove("input-error")
  );
  [dom.errorCodigo, dom.errorNombres, dom.errorSemestre, dom.errorGrupo].forEach(
    (el) => (el.textContent = "")
  );
}

/** Marca visualmente un campo como inválido y muestra su mensaje. */
function marcarCampoInvalido(input, spanError, mensaje) {
  input.classList.add("input-error");
  spanError.textContent = mensaje;
}

/**
 * Valida los campos del formulario de registro.
 * @returns {boolean} true si todos los campos son válidos.
 */
function validarFormulario() {
  limpiarErroresFormulario();
  let esValido = true;

  const codigo = dom.inputCodigo.value.trim();
  const nombres = dom.inputNombres.value.trim();
  const semestre = dom.selectSemestre.value.trim();
  const grupo = dom.inputGrupo.value.trim();

  if (codigo === "") {
    marcarCampoInvalido(dom.inputCodigo, dom.errorCodigo, "El código de estudiante es obligatorio.");
    esValido = false;
  } else if (!/^[A-Za-z0-9-]{3,20}$/.test(codigo)) {
    marcarCampoInvalido(dom.inputCodigo, dom.errorCodigo, "Usa solo letras, números y guiones (3-20 caracteres).");
    esValido = false;
  } else if (
    estado.participantes.some((p) => normalizarTexto(p.codigo_estudiante) === normalizarTexto(codigo))
  ) {
    // Validación adicional en cliente para evitar duplicados antes de tocar la BD
    marcarCampoInvalido(dom.inputCodigo, dom.errorCodigo, "Este código ya está registrado.");
    esValido = false;
  }

  if (nombres === "") {
    marcarCampoInvalido(dom.inputNombres, dom.errorNombres, "Los apellidos y nombres son obligatorios.");
    esValido = false;
  } else if (nombres.length < 5) {
    marcarCampoInvalido(dom.inputNombres, dom.errorNombres, "Ingresa el nombre completo.");
    esValido = false;
  }

  if (semestre === "") {
    marcarCampoInvalido(dom.selectSemestre, dom.errorSemestre, "Selecciona un semestre.");
    esValido = false;
  }

  if (grupo === "") {
    marcarCampoInvalido(dom.inputGrupo, dom.errorGrupo, "El grupo participante es obligatorio.");
    esValido = false;
  }

  return esValido;
}

/**
 * Maneja el envío del formulario: valida, inserta en Supabase y refresca la tabla.
 */
async function manejarRegistro(evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    mostrarToast("Revisa los campos marcados en rojo antes de continuar.", "error", "Formulario incompleto");
    return;
  }

  const nuevoParticipante = {
    codigo_estudiante: dom.inputCodigo.value.trim(),
    apellidos_nombres: dom.inputNombres.value.trim(),
    semestre: dom.selectSemestre.value.trim(),
    grupo: dom.inputGrupo.value.trim(),
  };

  dom.btnRegistrar.disabled = true;
  dom.btnRegistrar.textContent = "Registrando…";

  try {
    const { data, error } = await supabaseClient
      .from(TABLA)
      .insert([nuevoParticipante])
      .select()
      .single();

    if (error) {
      // El código 23505 de PostgreSQL = violación de restricción UNIQUE
      if (error.code === "23505") {
        marcarCampoInvalido(dom.inputCodigo, dom.errorCodigo, "Este código ya está registrado.");
        mostrarToast("Ese código de estudiante ya existe en la base de datos.", "error", "Registro duplicado");
      } else {
        throw error;
      }
      return;
    }

    // Inserta el nuevo registro al inicio del estado local (actualización automática sin recargar todo)
    estado.participantes.unshift(data);
    renderTabla();
    actualizarEstadisticas();

    mostrarToast(
      `${data.apellidos_nombres} fue registrado correctamente.`,
      "success",
      "Participante registrado"
    );

    dom.form.reset();
    limpiarErroresFormulario();
  } catch (err) {
    console.error("Error al registrar participante:", err);
    mostrarToast(
      "Ocurrió un error al registrar al participante. Inténtalo nuevamente.",
      "error",
      "Error al registrar"
    );
  } finally {
    dom.btnRegistrar.disabled = false;
    dom.btnRegistrar.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
      Registrar participante
    `;
  }
}

/* =====================================================================
   7. BÚSQUEDA Y ORDENAMIENTO DE LA TABLA
   ===================================================================== */

/** Filtro con debounce simple para no re-renderizar en cada pulsación. */
let temporizadorBusqueda = null;
function manejarBusqueda(evento) {
  clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = setTimeout(() => {
    estado.filtroTexto = evento.target.value;
    renderTabla();
  }, 180);
}

/** Maneja el clic sobre una cabecera de columna para ordenar la tabla. */
function manejarOrdenColumna(evento) {
  const columna = evento.currentTarget.dataset.sort;
  if (!columna || columna === "num") return; // la columna N° no es ordenable

  if (estado.ordenColumna === columna) {
    estado.ordenDireccion = estado.ordenDireccion === "asc" ? "desc" : "asc";
  } else {
    estado.ordenColumna = columna;
    estado.ordenDireccion = "asc";
  }
  renderTabla();
}

/* =====================================================================
   8. GENERACIÓN DE REPORTE PDF GENERAL (jsPDF + autoTable)
   ===================================================================== */

/**
 * Dibuja el encabezado institucional en la página actual del documento PDF.
 * Se reutiliza tanto en la primera página como en las páginas siguientes.
 */
function dibujarEncabezadoReporte(doc) {
  const anchoPagina = doc.internal.pageSize.getWidth();

  // Banda superior azul marino
  doc.setFillColor(11, 37, 69);
  doc.rect(0, 0, anchoPagina, 30, "F");

  // Línea dorada divisoria
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(1.1);
  doc.line(0, 30, anchoPagina, 30);

  // Espacio reservado para el logo institucional (círculo decorativo)
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.6);
  doc.circle(17, 15, 8, "S");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.5);
  doc.setTextColor(255, 255, 255);
  doc.text("LOGO", 17, 16, { align: "center" });

  // Textos del encabezado
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text("UNIVERSIDAD NACIONAL DEL ALTIPLANO", anchoPagina / 2, 12, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Facultad de Ingeniería Estadística e Informática", anchoPagina / 2, 18, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(229, 199, 107);
  doc.text("REPORTE GENERAL DE PARTICIPANTES · DATAFEST 2026", anchoPagina / 2, 25, { align: "center" });
}

/**
 * Genera el Reporte PDF general con todos los participantes registrados.
 * Usa jsPDF + jspdf-autotable para crear una tabla profesional con
 * encabezados azules, filas alternadas, numeración y pie de página.
 */
async function generarReportePDF() {
  if (estado.participantes.length === 0) {
    mostrarToast("No hay participantes registrados para incluir en el reporte.", "error");
    return;
  }

  mostrarOverlay("Generando reporte PDF…");

  // Pequeño delay para permitir que el overlay se pinte antes del trabajo síncrono pesado
  await new Promise((r) => setTimeout(r, 50));

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    const ahora = new Date();
    const fechaStr = formatoFechaLarga(ahora);
    const horaStr = formatoHora(ahora);
    const anchoPagina = doc.internal.pageSize.getWidth();

    // Lista ordenada igual a como se ve en pantalla (orden actual de la tabla)
    const lista = obtenerParticipantesFiltrados();

    // --- Encabezado de la primera página ---
    dibujarEncabezadoReporte(doc);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(70, 70, 70);
    doc.text(`Fecha de generación: ${fechaStr}`, 14, 38);
    doc.text(`Hora de generación: ${horaStr}`, anchoPagina - 14, 38, { align: "right" });

    // --- Filas de la tabla ---
    const filas = lista.map((p, i) => [
      i + 1,
      p.codigo_estudiante,
      p.apellidos_nombres,
      p.semestre,
      p.grupo,
      formatoFechaCorta(p.fecha_registro),
    ]);

    // --- Tabla profesional con autoTable ---
    doc.autoTable({
      startY: 44,
      head: [["N°", "Código", "Apellidos y Nombres", "Semestre", "Grupo", "Fecha"]],
      body: filas,
      styles: {
        fontSize: 8.5,
        textColor: [30, 30, 40],
        lineColor: [220, 224, 233],
        lineWidth: 0.2,
        cellPadding: 4,
      },
      headStyles: {
        fillColor: [11, 37, 69],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        halign: "center",
        fontSize: 8.5,
      },
      alternateRowStyles: { fillColor: [244, 246, 250] },
      columnStyles: {
        0: { halign: "center", cellWidth: 12 },
        3: { halign: "center", cellWidth: 22 },
        5: { halign: "center", cellWidth: 26 },
      },
      margin: { top: 44, left: 14, right: 14, bottom: 20 },
      // Se ejecuta cada vez que autoTable dibuja una página nueva (2da, 3ra, ...)
      didDrawPage: function (data) {
        if (data.pageNumber > 1) {
          dibujarEncabezadoReporte(doc);
        }
      },
    });

    // --- Bloque de resumen final ---
    let finalY = doc.lastAutoTable.finalY + 12;
    if (finalY > 250) {
      doc.addPage();
      dibujarEncabezadoReporte(doc);
      finalY = 44;
    }

    doc.setDrawColor(201, 162, 39);
    doc.setLineWidth(0.6);
    doc.roundedRect(14, finalY, anchoPagina - 28, 32, 3, 3);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(11, 37, 69);
    doc.text("RESUMEN DEL REPORTE", 20, finalY + 9);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(70, 70, 70);
    doc.text(`Total de participantes registrados: ${lista.length}`, 20, finalY + 17);
    doc.text(`Fecha de emisión: ${fechaStr}`, 20, finalY + 23);
    doc.text("Evento: DATAFEST 2026 · Universidad Nacional del Altiplano", 20, finalY + 29);

    // --- Pie de página con numeración correcta en TODAS las páginas ---
    const totalPaginas = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPaginas; i++) {
      doc.setPage(i);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(130, 130, 130);
      doc.text(`Página ${i} de ${totalPaginas}`, anchoPagina / 2, 290, { align: "center" });
      doc.text("DATAFEST 2026 · Universidad Nacional del Altiplano", 14, 290);
    }

    doc.save(`Reporte_DATAFEST2026_${ahora.getTime()}.pdf`);
    mostrarToast("El reporte PDF se generó y descargó correctamente.", "success", "Reporte generado");
  } catch (err) {
    console.error("Error al generar el reporte PDF:", err);
    mostrarToast("Ocurrió un error al generar el reporte PDF.", "error");
  } finally {
    ocultarOverlay();
  }
}

/* =====================================================================
   9. GENERACIÓN DE CERTIFICADO PDF INDIVIDUAL
   ===================================================================== */

/** Dibuja un pequeño adorno decorativo en una esquina del certificado. */
function dibujarAdornoEsquina(doc, x, y, flipX, flipY) {
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.8);
  doc.line(x, y, x + 9 * flipX, y);
  doc.line(x, y, x, y + 9 * flipY);
  doc.setFillColor(201, 162, 39);
  doc.circle(x, y, 1, "F");
}

/** Dibuja el bloque de una firma: línea + nombre + cargo, centrado en (x, y). */
function dibujarFirma(doc, x, y, nombre, cargo) {
  doc.setDrawColor(11, 37, 69);
  doc.setLineWidth(0.4);
  doc.line(x - 32, y, x + 32, y);

  doc.setFont("times", "bolditalic");
  doc.setFontSize(10);
  doc.setTextColor(11, 37, 69);
  doc.text(nombre, x, y + 6, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(cargo, x, y + 11, { align: "center" });
}

/** Dibuja el sello institucional circular decorativo (generado por código, sin imágenes externas). */
function dibujarSelloInstitucional(doc, cx, cy, radio) {
  // Anillo exterior dorado
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(1);
  doc.circle(cx, cy, radio, "S");

  // Anillo interior fino
  doc.setLineWidth(0.35);
  doc.circle(cx, cy, radio - 2.6, "S");

  // Puntos decorativos alrededor del anillo (estilo sello oficial)
  const totalPuntos = 20;
  doc.setFillColor(201, 162, 39);
  for (let i = 0; i < totalPuntos; i++) {
    const angulo = (i / totalPuntos) * 2 * Math.PI;
    const px = cx + Math.cos(angulo) * (radio - 1.1);
    const py = cy + Math.sin(angulo) * (radio - 1.1);
    doc.circle(px, py, 0.28, "F");
  }

  // Texto central del sello
  doc.setFont("times", "bold");
  doc.setFontSize(7);
  doc.setTextColor(11, 37, 69);
  doc.text("U N A", cx, cy - 2.5, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5);
  doc.text("DATAFEST", cx, cy + 1.2, { align: "center" });
  doc.text("2026", cx, cy + 4.2, { align: "center" });
}

/**
 * Genera el certificado PDF individual para un participante específico.
 * Formato A4 horizontal, con doble marco decorativo (azul marino + dorado),
 * sello institucional circular y código único de certificado.
 * @param {object} participante - Registro proveniente de Supabase.
 */
async function generarCertificadoPDF(participante) {
  mostrarOverlay("Generando certificado…");
  await new Promise((r) => setTimeout(r, 50));

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

    const W = doc.internal.pageSize.getWidth();  // 297 mm
    const H = doc.internal.pageSize.getHeight(); // 210 mm
    const numeroCertificado = generarNumeroCertificado(participante.id);
    const fechaEmision = formatoFechaLarga(new Date());

    /* ---------- Fondo ---------- */
    doc.setFillColor(253, 252, 248);
    doc.rect(0, 0, W, H, "F");

    /* ---------- Marco doble decorativo ---------- */
    doc.setDrawColor(11, 37, 69); // azul marino
    doc.setLineWidth(2.6);
    doc.rect(8, 8, W - 16, H - 16);

    doc.setDrawColor(201, 162, 39); // dorado
    doc.setLineWidth(0.9);
    doc.rect(13, 13, W - 26, H - 26);

    /* ---------- Adornos en las cuatro esquinas ---------- */
    dibujarAdornoEsquina(doc, 18, 18, 1, 1);
    dibujarAdornoEsquina(doc, W - 18, 18, -1, 1);
    dibujarAdornoEsquina(doc, 18, H - 18, 1, -1);
    dibujarAdornoEsquina(doc, W - 18, H - 18, -1, -1);

    /* ---------- Encabezado institucional ---------- */
    doc.setFont("times", "bold");
    doc.setFontSize(12.5);
    doc.setTextColor(11, 37, 69);
    doc.text("UNIVERSIDAD NACIONAL DEL ALTIPLANO", W / 2, 27, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(80, 80, 80);
    doc.text("Facultad de Ingeniería Estadística e Informática", W / 2, 33, { align: "center" });

    doc.setDrawColor(201, 162, 39);
    doc.setLineWidth(0.5);
    doc.line(W / 2 - 16, 37, W / 2 + 16, 37);

    /* ---------- Título del certificado ---------- */
    doc.setFont("times", "bolditalic");
    doc.setFontSize(28);
    doc.setTextColor(11, 37, 69);
    doc.text("CERTIFICADO DE PARTICIPACIÓN", W / 2, 52, { align: "center" });

    /* ---------- Texto introductorio ---------- */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(70, 70, 70);
    const introTexto =
      "La Universidad Nacional del Altiplano, a través de la Facultad de Ingeniería Estadística e Informática, otorga el presente Certificado de Participación a:";
    const introLineas = doc.splitTextToSize(introTexto, 200);
    doc.text(introLineas, W / 2, 63, { align: "center" });

    /* ---------- Nombre del participante (destacado) ---------- */
    const nombreCompleto = (participante.apellidos_nombres || "").toUpperCase();
    doc.setFont("times", "bolditalic");
    doc.setFontSize(30);
    doc.setTextColor(184, 144, 31);
    doc.text(nombreCompleto, W / 2, 90, { align: "center" });

    // Línea decorativa dorada bajo el nombre, ajustada al ancho del texto
    const anchoNombre = doc.getTextWidth(nombreCompleto);
    doc.setDrawColor(201, 162, 39);
    doc.setLineWidth(0.6);
    doc.line(W / 2 - anchoNombre / 2 - 6, 94, W / 2 + anchoNombre / 2 + 6, 94);

    /* ---------- Texto del mérito ---------- */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(70, 70, 70);
    const meritoTexto =
      "Por su destacada participación en el evento académico DATAFEST 2026, demostrando compromiso, responsabilidad, trabajo colaborativo y habilidades en el análisis y gestión de datos.";
    const meritoLineas = doc.splitTextToSize(meritoTexto, 195);
    doc.text(meritoLineas, W / 2, 104, { align: "center" });

    /* ---------- Grupo participante ---------- */
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(11, 37, 69);
    doc.text(`Grupo participante: ${participante.grupo}`, W / 2, 124, { align: "center" });

    /* ---------- Fecha y ciudad de emisión ---------- */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(90, 90, 90);
    doc.text(`Puno – Perú, ${fechaEmision}`, W / 2, 130, { align: "center" });

    /* ---------- Firmas ---------- */
    dibujarFirma(doc, 80, 168, "Dr. [Nombre del Decano]", "Decano · Facultad de Ingeniería Estadística e Informática");
    dibujarFirma(doc, W - 80, 168, "Ing. [Nombre del Organizador]", "Organizador General · DATAFEST 2026");

    /* ---------- Sello institucional (centro inferior) ---------- */
    dibujarSelloInstitucional(doc, W / 2, 162, 15.5);

    /* ---------- Código único de certificado y espacio para logo ---------- */
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`N° de certificado: ${numeroCertificado}`, 22, H - 14);
    doc.text("[ Espacio reservado para logo institucional ]", W - 22, H - 14, { align: "right" });

    doc.save(`${numeroCertificado}_${participante.codigo_estudiante}.pdf`);
    mostrarToast(
      `Certificado ${numeroCertificado} generado para ${participante.apellidos_nombres}.`,
      "success",
      "Certificado descargado"
    );
  } catch (err) {
    console.error("Error al generar el certificado:", err);
    mostrarToast("Ocurrió un error al generar el certificado.", "error");
  } finally {
    ocultarOverlay();
  }
}

/* =====================================================================
   10. INICIALIZACIÓN DE EVENTOS
   ===================================================================== */
function inicializar() {
  // Reloj en vivo del encabezado
  actualizarReloj();
  setInterval(actualizarReloj, 1000);

  // Carga inicial de participantes desde Supabase
  cargarParticipantes();

  // Envío del formulario de registro
  dom.form.addEventListener("submit", manejarRegistro);

  // Quita el estado de error de un campo en cuanto el usuario empieza a corregirlo
  [dom.inputCodigo, dom.inputNombres, dom.selectSemestre, dom.inputGrupo].forEach((input) => {
    input.addEventListener("input", () => input.classList.remove("input-error"));
  });

  // Buscador de la tabla
  dom.buscador.addEventListener("input", manejarBusqueda);

  // Botón de actualización manual
  dom.btnActualizar.addEventListener("click", () => {
    cargarParticipantes();
    mostrarToast("La lista de participantes fue actualizada.", "success");
  });

  // Ordenamiento al hacer clic en las cabeceras de la tabla
  dom.theadSortable.forEach((th) => th.addEventListener("click", manejarOrdenColumna));

  // Botón de generación de reporte PDF general
  dom.btnReportePDF.addEventListener("click", generarReportePDF);
}

// Punto de entrada: se ejecuta cuando el DOM está completamente cargado
document.addEventListener("DOMContentLoaded", inicializar);