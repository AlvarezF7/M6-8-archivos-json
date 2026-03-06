# M6 -8- BancoEstado - Archivos Json

# Descripción

Este proyecto simula un sistema de gestión de cuentas de clientes para BancoEstado, permitiendo administrar cuentas RUT y cuentas de ahorro. Los ejecutivos del banco pueden crear clientes, agregar cuentas, listar información y eliminar clientes o cuentas de manera sencilla a través de un frontend web.

# Tecnologias Utilizadas

- Node.js.
- Express.
- Html.
- CSS.
- JavaScript.
- Almacenamiento: Archivo JSON (simulando base de datos)

## Estructura del proyecto

bancoestado/
│
├── server.js
├── database.js
├── clientes.json
│
├── models/
│ └── clienteModel.js
│
└── public/
├── index.html
├── app.js
└── css/
└── styles.css

## Funcionalidades
- Listar todos los clientes y sus cuentas.  
- Crear un cliente con cuenta rut o cuenta de ahorro.  
- Mostrar todas las cuentas en una tabla.  
- Crear un cliente nuevo con cuenta RUT o cuenta de ahorro.   
- Agregar cuenta RUT a cliente existente.  
- Agregar cuenta de ahorro a cliente existente (basado en RUT).    
- Eliminar una cuenta RUT de un cliente.  
- Eliminar una cuenta de ahorro de un cliente.  
- Formato de saldos en moneda local ($10.000).  
- Inputs se limpian automáticamente tras agregar cuentas. 

s.

## Endpoints de la API

| Método | Endpoint | Descripción |
|------|------|------|
| GET    | `/clientes` | Lista todos los clientes con sus cuentas |
| GET    | `/clientes/rut` | Lista clientes que tienen cuenta RUT |
| GET    | `/clientes/cuentas` | Lista todas las cuentas en formato de tabla |
| POST   | `/clientes/rut` | Crear cliente con cuenta RUT |
| POST   | `/clientes/ahorro` | Crear cliente con cuenta de ahorro o agregar cuenta de ahorro a cliente existente |
| POST   | `/clientes/:id/rut` | Agregar cuenta RUT a un cliente existente |
| POST   | `/clientes/:id/ahorro` | Agregar cuenta de ahorro a un cliente existente |
| DELETE | `/clientes/:id` | Eliminar un cliente y todas sus cuentas |
| DELETE | `/clientes/:id/rut` | Eliminar la cuenta RUT de un cliente |
| DELETE | `/clientes/:id/ahorro/:num` | Eliminar una cuenta de ahorro específica |


## Ejecución del proyecto

1. Instalar dependencias  bsch **npm install**
2. Ejecutar Servidor  **npm start**
3. Abrir Navegador http://localhost:3000.

# Autor
