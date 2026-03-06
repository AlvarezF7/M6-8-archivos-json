//funciones para aceder a la base de datos

const fs = require('fs');
const clientes = 'clientes.json';

function leerClientes() {
    const data = fs.readFileSync(clientes, 'utf8');
    return JSON.parse(data);
}

function guardarClientes(data) {
    fs.writeFileSync(clientes, JSON.stringify(data, null, 2));
}

module.exports = { leerClientes, guardarClientes };