<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $codigo = $_POST['codigo'];
    $nombres = $_POST['nombres'];
    $apellido_paterno = $_POST['apellido_paterno'];
    $apellido_materno = $_POST['apellido_materno'];
    $edad = $_POST['edad'];

    // Abrir o crear archivo CSV
    $archivo = fopen("datos.csv", "a");
    
    // Escribir los datos en el CSV
    fputcsv($archivo, [$codigo, $nombres, $apellido_paterno, $apellido_materno, $edad]);
    
    fclose($archivo);

    echo "<h2>Datos guardados correctamente.</h2>";
    echo "<a href='formulario.html'>Volver al formulario</a>";
}
?>