let registros = JSON.parse(localStorage.getItem("participantes")) || [];

// contador persistente
let contador = localStorage.getItem("contadorCodigo");
if(!contador) contador = 0;
else contador = parseInt(contador);

document.addEventListener("DOMContentLoaded", () => {
mostrarDatos();
actualizarContador();
});

// GUARDAR
function guardarRegistro(){

let dni = document.getElementById("dni").value.trim();
let nombre = document.getElementById("nombre").value.trim();
let institucion = document.getElementById("institucion").value.trim();
let rol = document.getElementById("rol").value;
let indice = document.getElementById("indice").value;

if(!dni || !nombre || !institucion || !rol){
alert("Complete todos los campos");
return;
}

// DNI 8 digitos
if(!/^\d{8}$/.test(dni)){
alert("DNI debe tener 8 dígitos");
return;
}

let fecha = new Date().toLocaleDateString();

let participante = {
codigo:"",
dni,
nombre,
institucion,
rol,
fecha
};

// EDITAR
if(indice !== ""){
participante.codigo = registros[indice].codigo;
registros[indice] = participante;
document.getElementById("indice").value = "";
}
// NUEVO
else{
participante.codigo = generarCodigo();
registros.push(participante);
}

guardarLocal();
limpiar();
mostrarDatos();
actualizarContador();
}

// CODIGO UNICO
function generarCodigo(){
contador++;
localStorage.setItem("contadorCodigo", contador);
return "CIE-" + String(contador).padStart(4,"0");
}

// MOSTRAR
function mostrarDatos(data = registros){
let tabla = document.getElementById("tablaDatos");
tabla.innerHTML = "";

data.forEach((p,i)=>{
tabla.innerHTML += `
<tr>
<td>${p.codigo}</td>
<td>${p.dni}</td>
<td>${p.nombre}</td>
<td>${p.institucion}</td>
<td>${p.rol}</td>
<td>${p.fecha}</td>
<td>
<button class="btn-editar" onclick="editar(${i})">Editar</button>
<button class="btn-eliminar" onclick="eliminar(${i})">Eliminar</button>
<button class="btn-certificado" onclick="certificado(${i})">Cert</button>
</td>
</tr>`;
});
}

// EDITAR
function editar(i){
let p = registros[i];
document.getElementById("dni").value = p.dni;
document.getElementById("nombre").value = p.nombre;
document.getElementById("institucion").value = p.institucion;
document.getElementById("rol").value = p.rol;
document.getElementById("indice").value = i;
}

// ELIMINAR
function eliminar(i){
if(confirm("Eliminar registro?")){
registros.splice(i,1);
guardarLocal();
mostrarDatos();
actualizarContador();
}
}

// BUSCAR
function buscarRegistro(){
let val = document.getElementById("buscador").value.toLowerCase();
let fil = registros.filter(p =>
p.dni.includes(val) ||
p.nombre.toLowerCase().includes(val)
);
mostrarDatos(fil);
}

// CONTADOR
function actualizarContador(){
document.getElementById("total").textContent = registros.length;
}

// LOCAL
function guardarLocal(){
localStorage.setItem("participantes", JSON.stringify(registros));
}

// LIMPIAR
function limpiar(){
document.getElementById("dni").value="";
document.getElementById("nombre").value="";
document.getElementById("institucion").value="";
document.getElementById("rol").value="";
}

// IMPRIMIR SOLO LISTA
function imprimirLista(){

let contenido = document.querySelector("table").outerHTML;

let w = window.open("");
w.document.write(`
<html>
<head>
<style>
body{font-family:Arial;padding:20px;}
table{width:100%;border-collapse:collapse;}
th,td{border:1px solid black;padding:8px;text-align:center;}
th{background:#1e3a8a;color:white;}
button{display:none;}
</style>
</head>
<body>
<h2>CONGRESO NACIONAL DE ESTADÍSTICA</h2>
${contenido}
</body>
</html>
`);
w.print();
}

// CSV
function exportarCSV(){
let csv="Codigo,DNI,Nombre,Institucion,Rol,Fecha\n";
registros.forEach(p=>{
csv+=`${p.codigo},${p.dni},${p.nombre},${p.institucion},${p.rol},${p.fecha}\n`;
});
let blob=new Blob([csv],{type:"text/csv"});
let url=URL.createObjectURL(blob);
let a=document.createElement("a");
a.href=url;
a.download="congreso.csv";
a.click();
}

// CERTIFICADO
function certificado(i){

let p = registros[i];

let w = window.open("");

w.document.write(`
<html>
<head>
<style>
body{margin:0;display:flex;justify-content:center;align-items:center;height:100vh;font-family:Georgia;background:#f1f5f9;}
.cert{width:1100px;height:750px;border:20px solid #1e3a8a;background:white;padding:50px;text-align:center;position:relative;}
h1{color:#1e3a8a;font-size:45px;}
h2{font-size:35px;}
.sello{position:absolute;top:20px;right:20px;border:3px solid #1e3a8a;width:100px;height:100px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;}
.firmas{position:absolute;bottom:60px;width:100%;display:flex;justify-content:space-around;}
</style>
</head>

<body>

<div class="cert">

<div class="sello">UNI<br>OFICIAL</div>

<h3>CONGRESO NACIONAL DE ESTADÍSTICA</h3>

<h1>CERTIFICADO</h1>

<p>La Universidad Nacional de Ingeniería certifica que</p>

<h2>${p.nombre}</h2>

<p>DNI: ${p.dni}</p>

<p>${p.rol} en el congreso</p>

<p>Fecha: ${p.fecha}</p>

<div class="firmas">
<div>Dr. Luis Ramírez<br>Director</div>
<div>Dra. María López<br>Decana</div>
</div>

</div>

</body>
</html>
`);

w.document.close();
}