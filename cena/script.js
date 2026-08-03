const almuerzos = [
    {
        nombre: "🍛 Ají de Gallina",
        descripcion: "Contiene pollo deshilachado, crema de ají amarillo, leche, pan, queso parmesano, nueces, arroz y papa sancochada."
    },
    {
        nombre: "🥩 Lomo Saltado",
        descripcion: "Contiene carne de res, cebolla, tomate, sillao, vinagre, papas fritas y arroz."
    },
    {
        nombre: "🍗 Arroz con Pollo",
        descripcion: "Contiene arroz verde, pollo, culantro, arvejas, zanahoria y choclo."
    },
    {
        nombre: "🐟 Ceviche",
        descripcion: "Contiene pescado fresco, limón, cebolla roja, ají, camote y choclo."
    },
    {
        nombre: "🍜 Tallarines Rojos",
        descripcion: "Contiene fideos, salsa de tomate, carne o pollo, cebolla, ajo y queso rallado."
    },
    {
        nombre: "🥔 Papa a la Huancaína",
        descripcion: "Contiene papa sancochada, salsa de ají amarillo, queso fresco, leche y galletas de soda."
    },
    {
        nombre: "🍚 Arroz Chaufa",
        descripcion: "Contiene arroz frito, pollo, huevo, cebolla china y sillao."
    },
    {
        nombre: "🥣 Caldo de Gallina",
        descripcion: "Contiene gallina, fideos, papa amarilla, huevo y cebolla china."
    }
];

function elegirAlmuerzo() {
    let indice = Math.floor(Math.random() * almuerzos.length);

    document.getElementById("resultado").innerHTML = `
        <h2>${almuerzos[indice].nombre}</h2>
        <p>${almuerzos[indice].descripcion}</p>
    `;
}