
const API_URL = "http://localhost:3000";

// Formatear valore
function formatoMoneda(valor) {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(valor);
}

// Limpiar inputs
function limpiarInputs(ids) {
    ids.forEach(id => document.getElementById(id).value = '');
}

// Listar cuentas 
async function listarClientes() {
    try {
        const res = await fetch(`${API_URL}/clientes/cuentas`);
        const cuentas = await res.json();

        const tbody = document.querySelector("#tablaClientes tbody");
        tbody.innerHTML = "";

        cuentas.forEach(cuenta => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${cuenta.id}</td>
                <td>${cuenta.nombre}</td>
                <td>${cuenta.rut || '-'}</td>
                <td>${cuenta.tipoCuenta}</td>
                <td>${cuenta.numeroCuenta}</td>
                <td>${formatoMoneda(cuenta.saldo)}</td>
                <td>
                    <button onclick="eliminarCuenta('${cuenta.tipoCuenta}', ${cuenta.id}, '${cuenta.numeroCuenta}')">
                        Eliminar Cuenta
                    </button>
                 </td>   
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        alert("Error al listar cuentas: " + err.message);
    }
}

// Agregar cliente con cuenta RUT
async function agregarClienteRUT() {
    const nombre = document.getElementById("nombreRUT").value;
    const rut = document.getElementById("rutRUT").value;
    const numeroCuenta = document.getElementById("numeroRUT").value;
    const saldo = parseFloat(document.getElementById("saldoRUT").value);

    try {
        const res = await fetch(`${API_URL}/clientes/rut`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, rut, numeroCuenta, saldo })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje);

        alert("Cliente agregado con cuenta RUT");
        listarClientes();
        limpiarInputs(["nombreRUT", "rutRUT", "numeroRUT", "saldoRUT"]);

    } catch (err) {
        alert("Error: " + err.message);
    }
}

// Agregar cliente o cuenta de ahorro según RUT existente
async function agregarClienteAH() {
    const nombre = document.getElementById("nombreAH").value;
    const rut = document.getElementById("rutAH").value;
    const numeroCuenta = document.getElementById("numeroAH").value;
    const saldo = parseFloat(document.getElementById("saldoAH").value);

    if (!rut || !nombre || !numeroCuenta || saldo == null) {
        alert("Debe completar todos los campos de la cuenta de ahorro");
        return;
    }

    try {
        // Llamar a la ruta /clientes/ahorro del servidor
        const res = await fetch(`${API_URL}/clientes/ahorro`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, rut, numeroCuenta, saldo })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje);

        if (data.mensaje.includes("existente")) {
            alert("Cuenta de ahorro agregada a cliente existente");
        } else {
            alert("Cliente nuevo creado con cuenta de ahorro");
        }

        listarClientes();
        limpiarInputs(["nombreAH", "rutAH", "numeroAH", "saldoAH"]);

    } catch (err) {
        alert("Error: " + err.message);
    }
}
//Elimina cuenta especifica de un cliente
async function eliminarCuenta(tipoCuenta, id, numeroCuenta) {

    if (!confirm(`¿Eliminar ${tipoCuenta} Nº ${numeroCuenta}?`)) return;

    let url;

    if (tipoCuenta === "Cuenta RUT") {
        url = `${API_URL}/clientes/${id}/rut`;
    } else {
        url = `${API_URL}/clientes/${id}/ahorro/${numeroCuenta}`;
    }

    try {
        const res = await fetch(url, { method: "DELETE"});
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.mensaje);
        }
        alert("Cuenta eliminada correctamente");
        listarClientes();

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// Copiar RUT sin dígito verificador al input número cuenta RUT
const rutInput = document.getElementById("rutRUT");
const numeroRUTInput = document.getElementById("numeroRUT");

if (rutInput && numeroRUTInput) {
    rutInput.addEventListener("input", () => {
        const rutSinDV = rutInput.value.split("-")[0];
        numeroRUTInput.value = rutSinDV;
    });
}

// carga la pagina
document.addEventListener("DOMContentLoaded", listarClientes);