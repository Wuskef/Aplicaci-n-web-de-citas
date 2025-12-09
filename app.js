class Cita {

    constructor(id, fecha, nombre, apellidos, dni, telefono, nacimiento, observaciones) {
        this.id = id;
        this.fecha = fecha;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dni = dni;
        this.telefono = telefono;
        this.nacimiento = nacimiento;
        this.observaciones = observaciones;
    }
}

function setCookie(name, value, days = 365) {
    const expires = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

function getCookie(name) {
    const cookies = document.cookie.split('; ');
    const cookie = cookies.find(c => c.startsWith(name + "="));
    return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
}

function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
}

function guardarCita(cita) {
    setCookie("cita_" + cita.id, JSON.stringify(cita));
}

function getCitas() {
    const cookies = document.cookie.split("; ");
    const citas = [];
    cookies.forEach(c => {
        if (c.startsWith("cita_")) {
            citas.push(JSON.parse(decodeURIComponent(c.split("=")[1])));
        }
    });
    return citas.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function cargarCitas() {
    const lista = getCitas();
    const tbody = document.getElementById("listaCitas");
    tbody.innerHTML = "";

    if (lista.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">dato vacío</td></tr>';
        return;
    }

    lista.forEach((cita, index) => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${cita.fecha}</td>
            <td>${cita.nombre} ${cita.apellidos}</td>
            <td>${cita.telefono}</td>
            <td>
                <button onclick="editarCita('${cita.id}')">Modificar</button>
                <button onclick="eliminarCita('${cita.id}')">Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

document.getElementById("formCita").addEventListener("submit", function(e) {
    e.preventDefault();

    document.querySelectorAll(".error").forEach(el => el.classList.remove("error"));
    document.querySelectorAll(".error-msg").forEach(el => el.remove());
    let errores = 0;

    function marcarError(input, mensaje) {
        input.classList.add("error");
        const p = document.createElement("p");
        p.classList.add("error-msg");
        p.textContent = mensaje;
        input.parentNode.appendChild(p);
        errores++;
    }

    const idCita = document.getElementById("idCita");
    const fechaInput = document.getElementById("fecha");
    const nombreInput = document.getElementById("nombre");
    const apellidosInput = document.getElementById("apellidos");
    const dniInput = document.getElementById("dni");
    const telefonoInput = document.getElementById("telefono");
    const nacimientoInput = document.getElementById("nacimiento");
    const observacionesInput = document.getElementById("observaciones");

    if (!fechaInput.value) marcarError(fechaInput, "La fecha es obligatoria.");
    if (!nombreInput.value.trim()) marcarError(nombreInput, "El nombre es obligatorio.");
    if (!apellidosInput.value.trim()) marcarError(apellidosInput, "Los apellidos son obligatorios.");
    if (!dniInput.value.trim()) marcarError(dniInput, "El DNI es obligatorio.");
    if (!telefonoInput.value.trim()) {
        marcarError(telefonoInput, "El teléfono es obligatorio.");
    } else if (isNaN(telefonoInput.value)) {
        marcarError(telefonoInput, "El teléfono debe ser numérico.");
    }
    if (!nacimientoInput.value) marcarError(nacimientoInput, "La fecha de nacimiento es obligatoria.");

    if (errores > 0) return;

    const id = idCita.value || Date.now().toString();
    const nuevaCita = new Cita(
        id,
        fechaInput.value,
        nombreInput.value,
        apellidosInput.value,
        dniInput.value,
        telefonoInput.value,
        nacimientoInput.value,
        observacionesInput.value
    );

    guardarCita(nuevaCita);
    cargarCitas();

    this.reset();
    idCita.value = "";
});
 
function editarCita(id) {
    const lista = getCitas();
    const cita = lista.find(c => c.id == id);
    if (!cita) return;

    document.getElementById("idCita").value = cita.id;
    document.getElementById("fecha").value = cita.fecha;
    document.getElementById("nombre").value = cita.nombre;
    document.getElementById("apellidos").value = cita.apellidos;
    document.getElementById("dni").value = cita.dni;
    document.getElementById("telefono").value = cita.telefono;
    document.getElementById("nacimiento").value = cita.nacimiento;
    document.getElementById("observaciones").value = cita.observaciones;
}

function eliminarCita(id) {
    deleteCookie("cita_" + id);
    cargarCitas();
}

window.onload = cargarCitas;
