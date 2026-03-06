//estructura del cliente

function crearCliente({ id, nombre, rut = null, numeroCuenta, saldo, tipoCuenta = 'RUT' }) {
    const cliente = {
        id,
        nombre,
        rut,
        cuentaRUT: null,
        cuentasAhorro: []
    };

    if (tipoCuenta === 'RUT') {
        cliente.cuentaRUT = { numero: numeroCuenta, saldo };
    } else if (tipoCuenta === 'AHORRO') {
        cliente.cuentasAhorro.push({ numero: numeroCuenta, saldo });
    } else {
        throw new Error('Tipo de cuenta inválido');
    }

    if (!cliente.cuentaRUT && cliente.cuentasAhorro.length === 0) {
        throw new Error('El cliente debe tener al menos una cuenta RUT o de ahorro');
    }

    return cliente;
}

module.exports = { crearCliente };