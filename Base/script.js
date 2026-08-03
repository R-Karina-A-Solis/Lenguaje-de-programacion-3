/* ===========================================================
   DataFest UNA-Puno — lógica de la aplicación
   - Conexión a Supabase (base de datos en la nube)
   - Registro y listado de participantes
   - Generación de reporte PDF (todos los participantes)
   - Generación de certificado individual en PDF
=========================================================== */

/* =====================  1) CONFIGURA AQUÍ TU SUPABASE  ===================== *
 * 1. Entra a https://app.supabase.com → tu proyecto → Settings → API
 * 2. Copia "Project URL" y pégalo en SUPABASE_URL
 * 3. Copia la clave "anon public" y pégala en SUPABASE_ANON_KEY
 * ============================================================================ */
const SUPABASE_URL = "https://xulddahxnfeclqczuinc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2QtTh6vpXIECZISAVW9sRQ_4rEW8b_Z";

const TABLE = "participantes";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* Datos institucionales (usados en el certificado) */
const INSTITUCION = {
  universidad: "Universidad Nacional del Altiplano",
  facultad: "Facultad de Ingeniería Estadística e Informática",
  evento: "DataFest",
  decano: "Dr. María Rolón",
  decanoCargo: "Decano(a) de la Facultad",
  organizador: "Juan Torres",
  organizadorCargo: "Organizador del DataFest",
  ciudad: "Puno, Perú",
};

/* =====================  ESTADO  ===================== */
let participantesCache = [];

/* =====================  HELPERS UI  ===================== */
const $ = (sel) => document.querySelector(sel);

function showToast(msg, isError = false) {
  const toast = $("#toast");
  toast.textContent = msg;
  toast.classList.toggle("err", isError);
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 3200);
}

function setFormStatus(msg, type) {
  const el = $("#form-status");
  el.textContent = msg;
  el.className = "form-status" + (type ? " " + type : "");
}

function fullName(p) {
  return `${p.apellidos}, ${p.nombres}`;
}

/* =====================  REGISTRO  ===================== */
const form = $("#form-registro");
const btnRegistrar = $("#btn-registrar");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    codigo: $("#codigo").value.trim(),
    apellidos: $("#apellidos").value.trim(),
    nombres: $("#nombres").value.trim(),
    semestre: $("#semestre").value,
    grupo: $("#grupo").value.trim() || null,
    base_datos: $("#base_datos").value.trim() || null,
    motivo: $("#motivo").value.trim() ||
      "Participación destacada en el DataFest, demostrando compromiso, análisis riguroso y trabajo en equipo.",
  };

  if (!payload.codigo || !payload.apellidos || !payload.nombres || !payload.semestre) {
    setFormStatus("Completa los campos obligatorios.", "err");
    return;
  }

  btnRegistrar.disabled = true;
  setFormStatus("Registrando…", "");

  const { error } = await supabaseClient.from(TABLE).insert([payload]);

  btnRegistrar.disabled = false;

  if (error) {
    console.error(error);
    if (error.code === "23505") {
      setFormStatus("Ese código de estudiante ya está registrado.", "err");
    } else {
      setFormStatus("Error al registrar: " + error.message, "err");
    }
    showToast("No se pudo registrar al participante", true);
    return;
  }

  setFormStatus("¡Participante registrado correctamente!", "ok");
  showToast("Participante registrado ✓");
  form.reset();
  cargarParticipantes();
});

/* =====================  LISTADO  ===================== */
async function cargarParticipantes() {
  const tbody = $("#tbody-participantes");
  tbody.innerHTML = `<tr class="empty-row"><td colspan="6">Cargando participantes…</td></tr>`;

  const { data, error } = await supabaseClient
    .from(TABLE)
    .select("*")
    .order("creado_en", { ascending: true });

  if (error) {
    console.error(error);
    tbody.innerHTML = `<tr class="empty-row"><td colspan="6">Error al cargar: ${error.message}</td></tr>`;
    showToast("Error al cargar participantes", true);
    return;
  }

  participantesCache = data || [];
  $("#count-pill").textContent = participantesCache.length;

  if (participantesCache.length === 0) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="6">Aún no hay participantes registrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = participantesCache.map((p, i) => `
    <tr>
      <td>${p.codigo}</td>
      <td>${fullName(p)}</td>
      <td>${p.semestre}</td>
      <td class="muted">${p.grupo || "—"}</td>
      <td class="muted">${p.base_datos || "—"}</td>
      <td><button class="btn btn--cert" data-idx="${i}">⬇ Certificado</button></td>
    </tr>
  `).join("");

  tbody.querySelectorAll(".btn--cert").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = participantesCache[Number(btn.dataset.idx)];
      generarCertificado(p);
    });
  });
}

$("#btn-refresh").addEventListener("click", cargarParticipantes);

/* =====================  REPORTE PDF (TODOS)  ===================== */
$("#btn-pdf-reporte").addEventListener("click", () => {
  if (participantesCache.length === 0) {
    showToast("No hay participantes para reportar", true);
    return;
  }
  generarReportePDF(participantesCache);
});

function generarReportePDF(lista) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  const pageW = doc.internal.pageSize.getWidth();
  const navy = [18, 26, 69];
  const gold = [199, 154, 75];
  const inkSoft = [92, 97, 136];

  // Encabezado institucional
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageW, 86, "F");
  doc.setFillColor(...gold);
  doc.rect(0, 86, pageW, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(20);
  doc.text(INSTITUCION.universidad, 40, 36);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(225, 220, 240);
  doc.text(INSTITUCION.facultad, 40, 54);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...gold);
  const titulo = `Reporte de Participantes — ${INSTITUCION.evento}`;
  doc.text(titulo, pageW - 40, 36, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(225, 220, 240);
  const fecha = new Date().toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" });
  doc.text(`Generado el ${fecha}`, pageW - 40, 54, { align: "right" });

  // Tabla
  const filas = lista.map((p, i) => [
    i + 1,
    p.codigo,
    fullName(p),
    p.semestre,
    p.grupo || "—",
    p.base_datos || "—",
    p.certificado_id || "—",
  ]);

  doc.autoTable({
    startY: 112,
    head: [["N°", "Código", "Apellidos y nombres", "Sem.", "Grupo", "Base de datos", "ID certificado"]],
    body: filas,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9.5,
      cellPadding: 7,
      textColor: [29, 34, 64],
      lineColor: [228, 225, 245],
      lineWidth: 0.6,
    },
    headStyles: {
      fillColor: navy,
      textColor: [246, 236, 214],
      fontStyle: "bold",
      fontSize: 9.5,
    },
    alternateRowStyles: { fillColor: [250, 248, 255] },
    columnStyles: {
      0: { cellWidth: 28, halign: "center" },
      3: { cellWidth: 40, halign: "center" },
    },
    margin: { left: 40, right: 40 },
    didDrawPage: () => {
      const pc = doc.internal.getCurrentPageInfo().pageNumber;
      const totalPages = doc.internal.getNumberOfPages();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...inkSoft);
      doc.text(
        `Página ${pc} de ${totalPages}  ·  Total de participantes: ${lista.length}`,
        pageW / 2,
        doc.internal.pageSize.getHeight() - 20,
        { align: "center" }
      );
    },
  });

  doc.save(`Reporte_DataFest_${Date.now()}.pdf`);
  showToast("Reporte PDF generado ✓");
}

/* =====================  CERTIFICADO INDIVIDUAL PDF  ===================== */
function generarCertificado(p) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  const navy = [18, 26, 69];
  const navyDark = [10, 15, 42];
  const gold = [199, 154, 75];
  const goldLight = [218, 182, 110];
  const cream = [251, 248, 242];
  const ink = [29, 34, 64];
  const inkSoft = [92, 97, 136];

  // Fondo crema
  doc.setFillColor(...cream);
  doc.rect(0, 0, W, H, "F");

  // Marco exterior azul marino
  const margin = 26;
  doc.setFillColor(...navy);
  doc.roundedRect(margin, margin, W - margin * 2, H - margin * 2, 10, 10, "F");

  // Lienzo interior blanco
  const innerM = margin + 18;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(innerM, innerM, W - innerM * 2, H - innerM * 2, 4, 4, "F");

  // Línea dorada decorativa dentro del marco azul
  doc.setDrawColor(...goldLight);
  doc.setLineWidth(1.1);
  doc.roundedRect(innerM + 10, innerM + 10, W - (innerM + 10) * 2, H - (innerM + 10) * 2, 2, 2, "S");

  // Esquinas doradas (puntos decorativos)
  doc.setFillColor(...goldLight);
  [[margin + 10, margin + 10], [W - margin - 10, margin + 10],
   [margin + 10, H - margin - 10], [W - margin - 10, H - margin - 10]]
    .forEach(([x, y]) => doc.circle(x, y, 2.4, "F"));

  const cx = W / 2;
  let y = innerM + 56;

  // Nombre de la universidad / facultad (cabecera tipo logo institucional)
  doc.setTextColor(...navy);
  doc.setFont("times", "bold");
  doc.setFontSize(13.5);
  doc.text(INSTITUCION.universidad, cx, y, { align: "center" });

  y += 17;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...inkSoft);
  doc.text(INSTITUCION.facultad, cx, y, { align: "center" });

  // Título principal
  y += 46;
  doc.setFont("times", "bold");
  doc.setFontSize(34);
  doc.setTextColor(...navy);
  doc.text("Certificado de Participación", cx, y, { align: "center" });

  // "Se certifica que"
  y += 34;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...gold);
  doc.text("SE CERTIFICA QUE", cx, y, { align: "center", charSpace: 1.6 });

  // Nombre del participante (estilo script)
  y += 56;
  doc.setFont("times", "italic");
  doc.setFontSize(44);
  doc.setTextColor(...navyDark);
  doc.text(fullName(p), cx, y, { align: "center" });

  // línea dorada bajo el nombre
  y += 14;
  doc.setDrawColor(...goldLight);
  doc.setLineWidth(1);
  doc.line(cx - 170, y, cx + 170, y);

  // Cuerpo / motivo
  y += 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);
  doc.setTextColor(...ink);
  const grupoTxt = p.grupo ? ` como integrante del grupo "${p.grupo}"` : "";
  const bdTxt = p.base_datos
    ? ` con la base de datos registrada "${p.base_datos}"`
    : "";
  const cuerpo =
    `Por haber participado en el ${INSTITUCION.evento}, organizado por la ${INSTITUCION.facultad} ` +
    `de la ${INSTITUCION.universidad}${grupoTxt}${bdTxt}. ${p.motivo || ""}`;

  const cuerpoLines = doc.splitTextToSize(cuerpo, W - innerM * 2 - 200);
  doc.text(cuerpoLines, cx, y, { align: "center", lineHeightFactor: 1.5 });
  y += cuerpoLines.length * 16 + 26;

  // ====== Firmas ======
  const firmaY = H - margin - 96;
  const firmaW = 190;
  const leftX = cx - 260;
  const rightX = cx + 70;

  function dibujarFirma(x, nombre, cargo) {
    doc.setDrawColor(...goldLight);
    doc.setLineWidth(1);
    doc.line(x, firmaY, x + firmaW, firmaY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...navy);
    doc.text(nombre, x + firmaW / 2, firmaY + 16, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...inkSoft);
    doc.text(cargo, x + firmaW / 2, firmaY + 30, { align: "center" });
  }

  dibujarFirma(leftX, INSTITUCION.decano, INSTITUCION.decanoCargo);
  dibujarFirma(rightX, INSTITUCION.organizador, INSTITUCION.organizadorCargo);

  // Sello central
  const sealX = cx, sealY = firmaY - 6, sealR = 36;
  doc.setFillColor(...cream);
  doc.setDrawColor(...goldLight);
  doc.setLineWidth(1.4);
  doc.circle(sealX, sealY, sealR, "FD");
  doc.setDrawColor(...goldLight);
  doc.setLineWidth(0.7);
  doc.circle(sealX, sealY, sealR - 6, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...navy);
  doc.text("DATAFEST", sealX, sealY - 6, { align: "center" });
  doc.text(String(new Date().getFullYear()), sealX, sealY + 6, { align: "center" });
  doc.setFontSize(11);
  doc.text("★ ★ ★", sealX, sealY + 20, { align: "center" });

  // Pie: ID certificado, fecha, código y grupo
  const footY = H - margin - 26;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...inkSoft);
  doc.text(`ID del certificado: ${p.certificado_id || "—"}`, innerM + 26, footY);
  doc.text(`Código de estudiante: ${p.codigo}`, innerM + 26, footY + 13);

  const fechaEmision = new Date().toLocaleDateString("es-PE", { year: "numeric", month: "2-digit", day: "2-digit" });
  doc.text(`Fecha de emisión: ${fechaEmision}`, W - innerM - 26, footY, { align: "right" });
  if (p.grupo) {
    doc.text(`Grupo: ${p.grupo}`, W - innerM - 26, footY + 13, { align: "right" });
  }

  doc.save(`Certificado_${p.codigo}_${p.apellidos.replaceAll(" ", "_")}.pdf`);
  showToast(`Certificado de ${fullName(p)} generado ✓`);
}

/* =====================  INICIO  ===================== */
cargarParticipantes();