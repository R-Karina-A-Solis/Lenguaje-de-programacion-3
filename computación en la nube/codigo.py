# -- coding: utf-8 --
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                 TableStyle, PageBreak, KeepTogether)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER, TA_LEFT

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='TituloMain', fontSize=15, leading=18, spaceAfter=10,
                           alignment=TA_CENTER, fontName='Helvetica-Bold'))
styles.add(ParagraphStyle(name='Sub', fontSize=12.5, leading=15, spaceBefore=14, spaceAfter=6,
                           fontName='Helvetica-Bold', textColor=colors.HexColor('#1a3d6d')))
styles.add(ParagraphStyle(name='SubSmall', fontSize=11, leading=14, spaceBefore=8, spaceAfter=4,
                           fontName='Helvetica-Bold'))
styles.add(ParagraphStyle(name='Body', fontSize=10, leading=13.5, alignment=TA_JUSTIFY))
styles.add(ParagraphStyle(name='BodyLeft', fontSize=10, leading=13.5, alignment=TA_LEFT))
styles.add(ParagraphStyle(name='Formula', fontSize=10.3, leading=14, alignment=TA_LEFT,
                           fontName='Courier', leftIndent=10))
styles.add(ParagraphStyle(name='Answer', fontSize=10.3, leading=13.5, alignment=TA_LEFT,
                           textColor=colors.HexColor('#0b6e2f'), fontName='Helvetica-Bold'))
styles.add(ParagraphStyle(name='Small', fontSize=8.8, leading=11, alignment=TA_LEFT,
                           textColor=colors.HexColor('#444444')))

doc = SimpleDocTemplate("/home/claude/Solucion_Examen_Metodos_Optimizacion.pdf",
                         pagesize=letter,
                         topMargin=1.6*cm, bottomMargin=1.6*cm,
                         leftMargin=1.8*cm, rightMargin=1.8*cm)

story = []

def tbl(data, colw=None, header_rows=1, highlight_cells=None, fontsize=9, align='CENTER'):
    t = Table(data, colWidths=colw)
    style = [
        ('GRID', (0,0), (-1,-1), 0.6, colors.HexColor('#5b6b7a')),
        ('BACKGROUND', (0,0), (-1,header_rows-1), colors.HexColor('#dbe6f3')),
        ('FONTNAME', (0,0), (-1,header_rows-1), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,-1), fontsize),
        ('ALIGN', (0,0), (-1,-1), align),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
    ]
    if highlight_cells:
        for (r,c) in highlight_cells:
            style.append(('BACKGROUND', (c,r), (c,r), colors.HexColor('#fff3b0')))
    t.setStyle(TableStyle(style))
    return t

# =========================================================
# PORTADA
# =========================================================
story.append(Paragraph("Examen Final – Métodos de Optimización", styles['TituloMain']))
story.append(Paragraph("Universidad Nacional del Altiplano — Solución guía (31/07/2026)", styles['Body']))
story.append(Spacer(1, 10))

# =========================================================
# PARTE I
# =========================================================
story.append(Paragraph("I. Verdadero o Falso", styles['Sub']))

part1 = [
 ("1.", "El problema de transporte persigue realizar la asignación óptima de personas a ciertas tareas.",
  "FALSO", "Esa es la definición del <b>problema de asignación</b>, no del problema de transporte. "
  "El modelo de transporte distribuye un bien desde varios orígenes hacia varios destinos al mínimo costo, "
  "no asigna personas a tareas."),
 ("2.", "La función objetivo en el modelo de transporte prioriza la maximización.",
  "FALSO", "La función objetivo estándar del modelo de transporte es de <b>minimización</b> de costos "
  "(Z<sub>min</sub> = ΣΣ c<sub>ij</sub>x<sub>ij</sub>), como se define en la guía."),
 ("3.", "Si oferta y demanda no coinciden, se añade un origen o destino artificial (ficticio) para balancear el modelo.",
  "VERDADERO", "Es el procedimiento estándar: si Σoferta ≠ Σdemanda se agrega una fila u columna ficticia "
  "con costo 0 para igualar ambos totales antes de resolver."),
 ("4.", "El MODI no genera una solución inicial, sino que evalúa y optimiza una solución ya existente.",
  "VERDADERO", "Como indica la guía: “A partir de una tabla inicial con la primera solución factible calculada "
  "por cualquier método (esquina noroeste o Vogel)…”. El MODI parte de una solución ya construida; calcula "
  "u<sub>i</sub>, v<sub>j</sub> y los costos marginales para verificar/optimizar, no crea la solución inicial."),
 ("5.", "PERT/CPM organiza la información mediante métodos matemáticos para facilitar la toma de decisiones.",
  "VERDADERO", "Definición textual de la guía: “PERT/CPM es un método para organizar la información del "
  "proyecto… que permite apoyar el proceso de organización y decisión del jefe del proyecto.”"),
]

for num, enun, resp, just in part1:
    story.append(Paragraph(f"<b>{num}</b> {enun}", styles['BodyLeft']))
    story.append(Paragraph(f"Respuesta: <b>{resp}</b>", styles['Answer']))
    story.append(Paragraph(just, styles['Small']))
    story.append(Spacer(1,5))

story.append(PageBreak())

# =========================================================
# PARTE II
# =========================================================
story.append(Paragraph("II. Selección múltiple", styles['Sub']))

part2 = [
 ("1.", "La secuencia de actividades que determina la duración mínima de un proyecto se denomina:",
  "a. La ruta crítica",
  "Es la secuencia continua de actividades críticas; cualquier retraso en ellas retrasa todo el proyecto."),
 ("2.", "Permite planificar y organizar de forma lógica un programa detallado de largo plazo:",
  "c. Ventaja del modelo PERT/CPM",
  "Es la primera ventaja listada en la guía: “Enseña una disciplina lógica para planificar y organizar "
  "un programa detallado de largo alcance.”"),
 ("3.", "Una actividad se simboliza por:",
  "b. Una rama de la red",
  "La guía define: “Actividad… es simbolizado mediante una rama de la red de PERT”."),
 ("4.", "El modelo de asignación tiene como propósito:",
  "b. Asignar recursos de manera óptima",
  "El modelo de asignación busca asignar de forma óptima (uno a uno) recursos/personas a tareas, "
  "minimizando costo o maximizando beneficio."),
 ("5.", "Una de las ventajas del método VOGEL del modelo de transporte:",
  "c. Obtiene una solución inicial cercana a la óptima",
  "El método de Vogel usa penalidades, por lo que generalmente da una solución inicial más cercana al "
  "óptimo que la esquina noroeste, reduciendo iteraciones posteriores en MODI."),
]

for num, enun, resp, just in part2:
    story.append(Paragraph(f"<b>{num}</b> {enun}", styles['BodyLeft']))
    story.append(Paragraph(f"Respuesta correcta: <b>{resp}</b>", styles['Answer']))
    story.append(Paragraph(just, styles['Small']))
    story.append(Spacer(1,5))

story.append(PageBreak())

# =========================================================
# PARTE III - PROBLEMA DE TRANSPORTE
# =========================================================
story.append(Paragraph("III. Problema de transporte — Compañía ABC", styles['Sub']))

story.append(Paragraph("<b>Paso 1. Datos del problema</b>", styles['SubSmall']))
story.append(Paragraph(
 "Orígenes (empleados entrenados por ciudad): Arequipa = 20, Ica = 13, Lima = 36, Chiclayo = 16. "
 "Total oferta = 85.<br/>"
 "Destinos (clientes que solicitan servicio): Todos = 12, Monterrey = 23, WW (Volkswagen) = 21, Scala = 21. "
 "Total demanda = 77.<br/><br/>"
 "<b>Restricción:</b> los empleados de Chiclayo no completaron su entrenamiento en la computadora X1970, y "
 "los clientes Todos y Monterrey (equipo X540) <b>no pueden</b> recibir servicio de la región de Chiclayo. "
 "Estas rutas se marcan con costo <b>M</b> (muy grande) para impedir su uso.", styles['Body']))
story.append(Spacer(1,6))

story.append(Paragraph("<b>Paso 2. Verificación de balance oferta = demanda</b>", styles['SubSmall']))
story.append(Paragraph("Σoferta = 20+13+36+16 = 85 &nbsp;&nbsp;&nbsp; Σdemanda = 12+23+21+21 = 77",
                        styles['Formula']))
story.append(Paragraph(
 "Como 85 ≠ 77, el modelo está desbalanceado. Se agrega un destino ficticio con demanda = 85 − 77 = 8 "
 "y costo 0 en todas las filas, para balancear la tabla (85 = 85).", styles['Body']))
story.append(Spacer(1,6))

story.append(Paragraph("<b>Tabla inicial del problema de transporte</b>", styles['SubSmall']))
data_inicial = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Ficticio", "Oferta"],
 ["Arequipa", "8", "7", "4", "7", "0", "20"],
 ["Ica", "10", "3", "6", "8", "0", "13"],
 ["Lima", "7", "9", "4", "5", "0", "36"],
 ["Chiclayo", "M", "M", "8", "6", "0", "16"],
 ["Demanda", "12", "23", "21", "21", "8", "85"],
]
story.append(tbl(data_inicial, colw=[2.4*cm]+[2.05*cm]*6))
story.append(Spacer(1,10))

# ---------------------------------------------------------
story.append(Paragraph("Paso 3. Solución inicial — Método de VOGEL", styles['Sub']))
story.append(Paragraph(
 "Se calcula la penalidad de cada fila/columna (diferencia absoluta entre los dos costos menores), "
 "se elige la mayor penalidad y se asigna en la celda de menor costo de esa fila o columna.", styles['Body']))
story.append(Spacer(1,6))

story.append(Paragraph("<b>Iteración 1 — Penalidad 1</b>", styles['SubSmall']))
it1 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Ficticio", "Oferta", "P1"],
 ["Arequipa", "8", "7", "4", "7", "0", "20", "|4-0|=4"],
 ["Ica", "10", "3", "6", "8", "0", "13", "|3-0|=3"],
 ["Lima", "7", "9", "4", "5", "0", "36", "|4-0|=4"],
 ["Chiclayo", "M", "M", "8", "6", "0", "16", "|6-0|=6"],
 ["Demanda", "12", "23", "21", "21", "8", "85", ""],
 ["P1", "|8-7|=1", "|7-3|=4", "|4-4|=0", "|6-5|=1", "|0-0|=0", "", ""],
]
story.append(tbl(it1, colw=[2.1*cm,1.7*cm,1.9*cm,1.5*cm,1.6*cm,1.7*cm,1.6*cm,2.3*cm], fontsize=8))
story.append(Paragraph(
 "Penalidad mayor = 6 (fila Chiclayo). Menor costo en esa fila: Ficticio = 0. "
 "Se asigna X<sub>Chiclayo,Ficticio</sub> = mín(16,8) = <b>8</b>. Se cancela la columna Ficticio "
 "(demanda satisfecha) y la oferta de Chiclayo queda en 16−8 = 8.", styles['Body']))
story.append(Spacer(1,8))

story.append(Paragraph("<b>Iteración 2 — Penalidad 2</b> (columna Ficticio eliminada)", styles['SubSmall']))
it2 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Oferta", "P2"],
 ["Arequipa", "8", "7", "4", "7", "20", "|4-7|=3"],
 ["Ica", "10", "3", "6", "8", "13", "|3-6|=3"],
 ["Lima", "7", "9", "4", "5", "36", "|4-5|=1"],
 ["Chiclayo", "M", "M", "8", "6", "8", "|6-8|=2"],
 ["Demanda", "12", "23", "21", "21", "85", ""],
 ["P2", "|7-8|=1", "|3-7|=4", "|4-4|=0", "|5-6|=1", "", ""],
]
story.append(tbl(it2, colw=[2.1*cm,1.9*cm,2.1*cm,1.7*cm,1.7*cm,1.7*cm,2.4*cm], fontsize=8))
story.append(Paragraph(
 "Penalidad mayor = 4 (columna Monterrey). Menor costo en esa columna: Ica = 3. "
 "Se asigna X<sub>Ica,Monterrey</sub> = mín(13,23) = <b>13</b>. Se cancela la fila Ica "
 "(oferta agotada); demanda de Monterrey queda en 23−13 = 10.", styles['Body']))
story.append(Spacer(1,8))

story.append(Paragraph("<b>Iteración 3 — Penalidad 3</b> (fila Ica eliminada)", styles['SubSmall']))
it3 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Oferta", "P3"],
 ["Arequipa", "8", "7", "4", "7", "20", "|4-7|=3"],
 ["Lima", "7", "9", "4", "5", "36", "|4-5|=1"],
 ["Chiclayo", "M", "M", "8", "6", "8", "|6-8|=2"],
 ["Demanda", "12", "10", "21", "21", "85", ""],
 ["P3", "|7-8|=1", "|7-9|=2", "|4-4|=0", "|5-6|=1", "", ""],
]
story.append(tbl(it3, colw=[2.1*cm,1.9*cm,2.1*cm,1.7*cm,1.7*cm,1.7*cm,2.4*cm], fontsize=8))
story.append(Paragraph(
 "Penalidad mayor = 3 (fila Arequipa). Menor costo en esa fila: WW = 4. "
 "Se asigna X<sub>Arequipa,WW</sub> = mín(20,21) = <b>20</b>. Se cancela la fila Arequipa; "
 "demanda de WW queda en 21−20 = 1.", styles['Body']))
story.append(Spacer(1,8))

story.append(Paragraph("<b>Iteración 4</b> (fila Arequipa eliminada — quedan Lima y Chiclayo)", styles['SubSmall']))
story.append(Paragraph(
 "Como las celdas Chiclayo–Todos y Chiclayo–Monterrey están prohibidas (costo M), la penalidad de esas "
 "columnas se dispara (M − costo de Lima), forzando la asignación por el único camino factible: Lima.",
 styles['Body']))
it4 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Oferta"],
 ["Lima", "7", "9", "4", "5", "36"],
 ["Chiclayo", "M", "M", "8", "6", "8"],
 ["Demanda", "12", "10", "1", "21", "85"],
]
story.append(tbl(it4, colw=[2.1*cm,1.9*cm,2.1*cm,1.7*cm,1.7*cm,1.7*cm], fontsize=8))
story.append(Paragraph(
 "• Columna Todos (única opción factible = Lima, costo 7): X<sub>Lima,Todos</sub> = mín(36,12) = <b>12</b> "
 "→ demanda Todos satisfecha.<br/>"
 "• Columna Monterrey (única opción factible = Lima, costo 9): X<sub>Lima,Monterrey</sub> = mín(24,10) = <b>10</b> "
 "→ demanda Monterrey satisfecha.<br/>"
 "• Columna WW: penalidad mayor entre Lima(4) y Chiclayo(8) → se asigna en Lima: "
 "X<sub>Lima,WW</sub> = mín(14,1) = <b>1</b> → demanda WW satisfecha.<br/>"
 "• Solo queda la columna Scala con oferta de Lima = 13 y Chiclayo = 8 (total 21 = demanda). "
 "Se reparte directamente: X<sub>Lima,Scala</sub> = <b>13</b>, X<sub>Chiclayo,Scala</sub> = <b>8</b>.",
 styles['Body']))
story.append(Spacer(1,8))

story.append(Paragraph("<b>Tabla de asignación — Solución inicial VOGEL</b>", styles['SubSmall']))
sol_vogel = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Ficticio", "Oferta"],
 ["Arequipa", "8", "7", "4\n20", "7", "0", "20"],
 ["Ica", "10", "3\n13", "6", "8", "0", "13"],
 ["Lima", "7\n12", "9\n10", "4\n1", "5\n13", "0", "36"],
 ["Chiclayo", "M", "M", "8", "6\n8", "0\n8", "16"],
 ["Demanda", "12", "23", "21", "21", "8", "85"],
]
story.append(tbl(sol_vogel, colw=[2.3*cm,2.0*cm,2.1*cm,1.6*cm,1.6*cm,1.7*cm,1.6*cm], fontsize=8.3))
story.append(Spacer(1,6))
story.append(Paragraph("<b>Costo de la solución inicial (Vogel):</b>", styles['SubSmall']))
story.append(Paragraph(
 "Z = 20(4) + 13(3) + 12(7) + 10(9) + 1(4) + 13(5) + 8(6) + 8(0)<br/>"
 "Z = 80 + 39 + 84 + 90 + 4 + 65 + 48 + 0", styles['Formula']))
story.append(Paragraph("Z = $ 410", styles['Answer']))

story.append(PageBreak())

# =========================================================
# MODI
# =========================================================
story.append(Paragraph("Paso 4. Verificación y optimización — Método MODI", styles['Sub']))
story.append(Paragraph(
 "Celdas básicas (m+n−1 = 4+5−1 = 8, coincide con las 8 asignaciones obtenidas — no hay degeneración).",
 styles['Body']))
story.append(Spacer(1,6))

story.append(Paragraph("<b>MODI — Ronda 1</b>", styles['SubSmall']))
story.append(Paragraph("Ecuaciones u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub> para celdas básicas "
 "(se fija u<sub>Lima</sub> = 0, por ser la fila con más celdas básicas):", styles['Body']))
eq1 = [
 ["u_Arequipa + v_WW = 4", "u_Ica + v_Monterrey = 3"],
 ["u_Lima + v_Todos = 7", "u_Lima + v_Monterrey = 9"],
 ["u_Lima + v_WW = 4", "u_Lima + v_Scala = 5"],
 ["u_Chiclayo + v_Scala = 6", "u_Chiclayo + v_Ficticio = 0"],
]
story.append(tbl(eq1, colw=[8.6*cm,8.6*cm], header_rows=0, fontsize=9, align='LEFT'))
story.append(Spacer(1,6))
story.append(Paragraph(
 "Con u<sub>Lima</sub>=0: v<sub>Todos</sub>=7, v<sub>Monterrey</sub>=9, v<sub>WW</sub>=4, v<sub>Scala</sub>=5 → "
 "u<sub>Arequipa</sub>=4−4=0; u<sub>Ica</sub>=3−9=−6; u<sub>Chiclayo</sub>=6−5=1; v<sub>Ficticio</sub>=0−1=−1.",
 styles['Body']))

u_v_1 = [
 ["u_i \\ v_j", "v_Todos=7", "v_Monterrey=9", "v_WW=4", "v_Scala=5", "v_Ficticio=-1"],
 ["Arequipa (u=0)", "7", "9", "4", "5", "-1"],
 ["Ica (u=-6)", "1", "3", "-2", "-1", "-7"],
 ["Lima (u=0)", "7", "9", "4", "5", "-1"],
 ["Chiclayo (u=1)", "8", "10", "5", "6", "0"],
]
story.append(Spacer(1,6))
story.append(Paragraph("Matriz Z<sub>ij</sub> = u<sub>i</sub> + v<sub>j</sub> (todas las celdas):", styles['SubSmall']))
story.append(tbl(u_v_1, colw=[3.2*cm]+[2.85*cm]*5, fontsize=8))
story.append(Spacer(1,6))

story.append(Paragraph("Cálculo de C<sub>ij</sub> − Z<sub>ij</sub> (costos marginales) para celdas NO básicas:",
                        styles['SubSmall']))
cz1 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Ficticio"],
 ["Arequipa", "8-7=1", "7-9=-2", "básica", "7-5=2", "0-(-1)=1"],
 ["Ica", "10-1=9", "básica", "6-(-2)=8", "8-(-1)=9", "0-(-7)=7"],
 ["Lima", "básica", "9-9=0*", "básica", "básica", "0-(-1)=1"],
 ["Chiclayo", "M-8=+", "M-10=+", "8-5=3", "básica", "básica"],
]
story.append(tbl(cz1, colw=[2.2*cm]+[3.2*cm]*5, fontsize=8.3,
                  highlight_cells=[(1,2)]))
story.append(Paragraph(
 "*(Lima,Monterrey) es celda básica con valor 10; aquí solo se recalcula como referencia — no se evalúa.",
 styles['Small']))
story.append(Spacer(1,4))
story.append(Paragraph(
 "Se encontró un costo marginal <b>negativo</b>: C<sub>Arequipa,Monterrey</sub> − Z = 7 − 9 = <b>−2</b>. "
 "La solución NO es óptima todavía; entra a la base la variable X<sub>Arequipa,Monterrey</sub>.",
 styles['Body']))
story.append(Spacer(1,6))

story.append(Paragraph("<b>Circuito de ajuste (regla de las manecillas del reloj):</b>", styles['SubSmall']))
story.append(Paragraph(
 "(Arequipa,Monterrey) + → (Arequipa,WW) − → (Lima,WW) + → (Lima,Monterrey) − → regresa a (Arequipa,Monterrey).<br/>"
 "θ = mínimo de las celdas con signo “−”: mín(X<sub>Arequipa,WW</sub>=20 , X<sub>Lima,Monterrey</sub>=10) = "
 "<b>θ = 10</b>.", styles['Body']))
ajuste = [
 ["Celda", "Signo", "Valor anterior", "Ajuste", "Valor nuevo"],
 ["Arequipa - Monterrey", "+", "0 (entra)", "+10", "10"],
 ["Arequipa - WW", "-", "20", "-10", "10"],
 ["Lima - WW", "+", "1", "+10", "11"],
 ["Lima - Monterrey", "-", "10", "-10", "0 (sale)"],
]
story.append(tbl(ajuste, colw=[4.2*cm,1.8*cm,3.2*cm,2.4*cm,2.6*cm], fontsize=8.7))
story.append(Spacer(1,6))
story.append(Paragraph(
 "Nuevo costo: Z<sub>1</sub> = 410 + (10)(−2) = <b>$ 390</b>", styles['Answer']))

story.append(Spacer(1,10))
story.append(Paragraph("<b>Tabla de asignación — Solución mejorada</b>", styles['SubSmall']))
sol2 = [
 ["", "Todos", "Monterrey", "WW", "Scala", "Ficticio", "Oferta"],
 ["Arequipa", "8", "7\n10", "4\n10", "7", "0", "20"],
 ["Ica", "10", "3\n13", "6", "8", "0", "13"],
 ["Lima", "7\n12", "9", "4\n11", "5\n13", "0", "36"],
 ["Chiclayo", "M", "M", "8", "6\n8", "0\n8", "16"],
 ["Demanda", "12", "23", "21", "21", "8", "85"],
]
story.append(tbl(sol2, colw=[2.3*cm,2.0*cm,2.1*cm,1.6*cm,1.6*cm,1.7*cm,1.6*cm], fontsize=8.3))

story.append(PageBreak())

story.append(Paragraph("<b>MODI — Ronda 2 (comprobación de optimalidad)</b>", styles['SubSmall']))
story.append(Paragraph(
 "Celdas básicas ahora: (Arequipa,Monterrey), (Arequipa,WW), (Ica,Monterrey), (Lima,Todos), (Lima,WW), "
 "(Lima,Scala), (Chiclayo,Scala), (Chiclayo,Ficticio). Se fija nuevamente u<sub>Lima</sub> = 0:", styles['Body']))

eq2 = [
 ["u_Lima + v_Todos = 7  →  v_Todos = 7", "u_Lima + v_WW = 4  →  v_WW = 4"],
 ["u_Lima + v_Scala = 5  →  v_Scala = 5", "u_Arequipa + v_WW = 4  →  u_Arequipa = 0"],
 ["u_Arequipa + v_Monterrey = 7  →  v_Monterrey = 7", "u_Ica + v_Monterrey = 3  →  u_Ica = -4"],
 ["u_Chiclayo + v_Scala = 6  →  u_Chiclayo = 1", "u_Chiclayo + v_Ficticio = 0  →  v_Ficticio = -1"],
]
story.append(tbl(eq2, colw=[8.6*cm,8.6*cm], header_rows=0, fontsize=8.6, align='LEFT'))
story.append(Spacer(1,6))

story.append(Paragraph(
 "u: Arequipa=0, Ica=−4, Lima=0, Chiclayo=1 &nbsp;&nbsp;|&nbsp;&nbsp; "
 "v: Todos=7, Monterrey=7, WW=4, Scala=5, Ficticio=−1", styles['Formula']))
story.append(Spacer(1,8))

story.append(Paragraph("Costos marginales C<sub>ij</sub> − Z<sub>ij</sub> de las celdas no básicas:",
                        styles['SubSmall']))
cz2 = [
 ["Celda no básica", "C_ij", "Z_ij = u_i+v_j", "C_ij - Z_ij"],
 ["Arequipa - Todos", "8", "0+7=7", "1"],
 ["Arequipa - Scala", "7", "0+5=5", "2"],
 ["Arequipa - Ficticio", "0", "0-1=-1", "1"],
 ["Ica - Todos", "10", "-4+7=3", "7"],
 ["Ica - WW", "6", "-4+4=0", "6"],
 ["Ica - Scala", "8", "-4+5=1", "7"],
 ["Ica - Ficticio", "0", "-4-1=-5", "5"],
 ["Lima - Monterrey", "9", "0+7=7", "2"],
 ["Chiclayo - Todos", "M", "1+7=8", "M-8  (+)"],
 ["Chiclayo - Monterrey", "M", "1+7=8", "M-8  (+)"],
 ["Chiclayo - WW", "8", "1+4=5", "3"],
]
story.append(tbl(cz2, colw=[5.0*cm,2.6*cm,4.3*cm,3.5*cm], fontsize=8.6))
story.append(Spacer(1,8))
story.append(Paragraph(
 "Todos los costos marginales son <b>≥ 0</b>. Por lo tanto, esta es la <b>solución óptima</b>.",
 styles['Answer']))

story.append(Spacer(1,12))
story.append(Paragraph("Solución óptima final", styles['Sub']))
final_tab = [
 ["Origen", "Destino", "Unidades", "Costo unitario", "Costo total"],
 ["Arequipa", "Monterrey", "10", "7", "70"],
 ["Arequipa", "WW", "10", "4", "40"],
 ["Ica", "Monterrey", "13", "3", "39"],
 ["Lima", "Todos", "12", "7", "84"],
 ["Lima", "WW", "11", "4", "44"],
 ["Lima", "Scala", "13", "5", "65"],
 ["Chiclayo", "Scala", "8", "6", "48"],
 ["Chiclayo", "No asignado (ficticio)", "8", "0", "0"],
]
story.append(tbl(final_tab, colw=[2.7*cm,4.2*cm,2.4*cm,3.3*cm,3.2*cm], fontsize=9))
story.append(Spacer(1,8))
story.append(Paragraph(
 "Z<sub>óptimo</sub> = 70+40+39+84+44+65+48+0 = <b>$ 390</b>", styles['Answer']))
story.append(Spacer(1,6))
story.append(Paragraph(
 "Interpretación: el costo mínimo de asignar el servicio técnico es de $390. Arequipa atiende 10 llamadas de "
 "Monterrey y 10 de WW; Ica atiende 13 llamadas de Monterrey; Lima atiende 12 de Todos, 11 de WW y 13 de "
 "Scala; Chiclayo atiende 8 llamadas de Scala y sus 8 empleados restantes quedan sin asignar (ficticio), "
 "ya que por restricción no pueden atender a Todos ni a Monterrey.", styles['Body']))

doc.build(story)
print("PDF generado.")