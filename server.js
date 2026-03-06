const express = require('express');
const { leerClientes, guardarClientes } = require('./database');
const { crearCliente } = require('./models/clienteModel');

const app = express();
const PORT = 3000;

const path = require('path');
app.use(express.static(path.join(__dirname,'public')));/*front*/

app.use(express.json());


// Función para obtener próximo ID incremental
function obtenerNuevoId(clientes) {
    if (clientes.length === 0) return 1;
    return clientes.reduce((max, c) => (c.id > max ? c.id : max), 0) + 1;
}

// Listar todos los clientes
app.get('/clientes', (req, res) => {
    const data = leerClientes();
    res.json(data.clientes);
});

// Listar clientes con cuenta RUT
app.get('/clientes/rut', (req, res) => {
    const data = leerClientes();
    const clientesRut = data.clientes.filter(c => c.cuentaRUT);
    res.json(clientesRut);
});

// Listar cuentas como filas separadas (para tabla)
app.get('/clientes/cuentas', (req, res) => {
    const data = leerClientes();
    const cuentas = [];

    data.clientes.forEach(cliente => {
        if (cliente.cuentaRUT) {
            cuentas.push({
                id: cliente.id,
                nombre: cliente.nombre,
                rut: cliente.rut,
                tipoCuenta: "Cuenta RUT",
                numeroCuenta: cliente.cuentaRUT.numero,
                saldo: cliente.cuentaRUT.saldo
            });
        }
        cliente.cuentasAhorro.forEach(cuenta => {
            cuentas.push({
                id: cliente.id,
                nombre: cliente.nombre,
                rut: cliente.rut,
                tipoCuenta: "Cuenta Ahorro",
                numeroCuenta: cuenta.numero,
                saldo: cuenta.saldo
            });
        });
    });

    res.json(cuentas);
});

// Crear cliente nuevo o agregar cuenta de ahorro si RUT existe
app.post('/clientes/ahorro', (req, res) => {

    const { nombre, rut, numeroCuenta, saldo } = req.body;

    if (!nombre || !rut || !numeroCuenta || saldo == null) {
        return res.status(400).json({ mensaje: "Debe ingresar nombre, rut, numeroCuenta y saldo" });
    }

    const data = leerClientes();
    // validar que el numero de cuenta no exista en todo el banco
    const cuentaExiste = data.clientes.some(c => 
        (c.cuentaRUT && c.cuentaRUT.numero === numeroCuenta) ||
        c.cuentasAhorro.some(ca => ca.numero === numeroCuenta)
    );

    if (cuentaExiste) {
        return res.status(400).json({ mensaje: "El número de cuenta ya existe" });
    }
    // buscar cliente por RUT
    const cliente = data.clientes.find(c => c.rut === rut);

    if (cliente) {

        // agregar cuenta de ahorro al cliente existente
        cliente.cuentasAhorro.push({
            numero: numeroCuenta,
            saldo: saldo
        });

        guardarClientes(data);

        return res.json({
            mensaje: "Cuenta de ahorro agregada al cliente existente",
            cliente
        });

    } else {

        // crear cliente nuevo con cuenta de ahorro
        const nuevoId = data.clientes.length > 0
            ? Math.max(...data.clientes.map(c => c.id)) + 1
            : 1;

        const nuevoCliente = {
            id: nuevoId,
            nombre,
            rut,
            cuentaRUT: null,
            cuentasAhorro: [
                {
                    numero: numeroCuenta,
                    saldo: saldo
                }
            ]
        };

        data.clientes.push(nuevoCliente);

        guardarClientes(data);

        res.json({
            mensaje: "Cliente creado con cuenta de ahorro",
            cliente: nuevoCliente
        });
    }
});

// Crear cliente nuevo con cuenta RUT
app.post('/clientes/rut', (req, res) => {
    const { nombre, rut, numeroCuenta, saldo } = req.body;

    if (!nombre || !rut || !numeroCuenta || saldo == null) {
        return res.status(400).json({ mensaje: 'Debe ingresar nombre, RUT, número y saldo de la cuenta RUT' });
    }

    const data = leerClientes();
    // Validar que no exista cliente con ese RUT
    if (data.clientes.some(c => c.rut === rut)) {
        return res.status(400).json({ mensaje: 'Ya existe un cliente con ese RUT' });
    }
    // Validar número de cuenta única
    const cuentaExistente = data.clientes.some(c => 
        (c.cuentaRUT && c.cuentaRUT.numero === numeroCuenta) ||
        c.cuentasAhorro.some(ca => ca.numero === numeroCuenta)
    );
    if (cuentaExistente) {
        return res.status(400).json({ mensaje: 'El número de cuenta ya existe en el banco' });
    }
    const nuevoId = obtenerNuevoId(data.clientes);
    const nuevoCliente = crearCliente({
        id: nuevoId,
        nombre,
        rut,
        numeroCuenta,
        saldo,
        tipoCuenta: 'RUT'
    });
    data.clientes.push(nuevoCliente);
    guardarClientes(data);
    res.json({ mensaje: 'Cliente creado con cuenta RUT', cliente: nuevoCliente });
});

// Agregar cuenta RUT a cliente existente
app.post('/clientes/:id/rut', (req, res) => {
    const data = leerClientes();
    const cliente = data.clientes.find(c => c.id == req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    if (cliente.cuentaRUT) return res.status(400).json({ mensaje: 'Cliente ya tiene cuenta RUT' });

    // Validar número de cuenta único
    if (data.clientes.some(c => 
        (c.cuentaRUT && c.cuentaRUT.numero === req.body.numeroCuenta) ||
        c.cuentasAhorro.some(ca => ca.numero === req.body.numeroCuenta)
    )) {
        return res.status(400).json({ mensaje: 'El número de cuenta ya existe en el banco' });
    }

    cliente.cuentaRUT = { numero: req.body.numeroCuenta, saldo: req.body.saldo };
    guardarClientes(data);
    res.json({ mensaje: 'Cuenta RUT agregada', cliente });
});

// Agregar cuenta de ahorro a cliente existente
app.post('/clientes/:id/ahorro', (req, res) => {
    const data = leerClientes();
    const cliente = data.clientes.find(c => c.id == req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: 'Cliente no encontrado' });

    // Validar número de cuenta único
    if (
        cliente.cuentaRUT?.numero === req.body.numeroCuenta ||
        cliente.cuentasAhorro.some(ca => ca.numero === req.body.numeroCuenta)
    ) {
        return res.status(400).json({ mensaje: 'El número de cuenta ya existe' });
    }

    cliente.cuentasAhorro.push({ numero: req.body.numeroCuenta, saldo: req.body.saldo });
    guardarClientes(data);
    res.json({ mensaje: 'Cuenta de ahorro agregada', cliente });
});

// Eliminar cliente y todas sus cuentas
app.delete('/clientes/:id', (req, res) => {
    const data = leerClientes();
    const index = data.clientes.findIndex(c => c.id == req.params.id);
    if (index === -1) return res.status(404).json({ mensaje: 'Cliente no encontrado' });

    const eliminado = data.clientes.splice(index, 1);
    guardarClientes(data);
    res.json({ mensaje: 'Cliente eliminado', cliente: eliminado[0] });
});

// Eliminar cuenta RUT
app.delete('/clientes/:id/rut', (req, res) => {
    const data = leerClientes();
    const cliente = data.clientes.find(c => c.id == req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    if (!cliente.cuentaRUT) return res.status(400).json({ mensaje: 'Cliente no tiene cuenta RUT' });

    cliente.cuentaRUT = null;
    guardarClientes(data);
    res.json({ mensaje: 'Cuenta RUT eliminada', cliente });
});

// Eliminar cuenta de ahorro
app.delete('/clientes/:id/ahorro/:num', (req, res) => {
    const data = leerClientes();
    const cliente = data.clientes.find(c => c.id == req.params.id);
    if (!cliente) return res.status(404).json({ mensaje: 'Cliente no encontrado' });

    const index = cliente.cuentasAhorro.findIndex(c => c.numero == req.params.num);
    if (index === -1) return res.status(404).json({ mensaje: 'Cuenta de ahorro no encontrada' });

    const eliminado = cliente.cuentasAhorro.splice(index, 1);
    guardarClientes(data);
    res.json({ mensaje: 'Cuenta de ahorro eliminada', cuenta: eliminado[0], cliente });
});

// inicia server
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});