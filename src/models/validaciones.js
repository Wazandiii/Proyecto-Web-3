// Reglas del registro (nombre, apellidos, teléfono, Gmail y contraseña). Se usan en el formulario y
// deben repetirse en el servidor (el backend ya las usa en /auth/registro).
// Las "expresiones regulares" (RE_...) son patrones de texto que describen qué formato es válido.
const LETRAS = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const RE_NOMBRE = new RegExp(`^[${LETRAS}]+$`); // un solo nombre, sin espacios
const RE_APELLIDO = new RegExp(`^[${LETRAS}]+(?:[ '-][${LETRAS}]+)*$`); // permite "De la Cruz" o "Pérez-Gómez"
const RE_TELEFONO = /^\+?\d{7,15}$/;                // opcional "+", y entre 7 y 15 dígitos
const RE_GMAIL = /^[a-z0-9._%+-]+@gmail\.com$/i;    // solo correos @gmail.com

// Quita espacios y guiones del teléfono antes de validarlo: "555 123-4567" -> "5551234567"
export const limpiarTelefono = (t) => t.replace(/[\s-]/g, '');

// Revisa todos los campos del registro. Devuelve un objeto con un mensaje por cada campo con error
// (si está vacío, todo está bien). `existeUsuario` es una función que dice si el nombre ya existe.
export function validarRegistro(v, existeUsuario) {
  const e = {};
  if (!RE_TELEFONO.test(limpiarTelefono(v.telefono))) e.telefono = 'Ingresa un número válido (solo dígitos, de 7 a 15).';
  if (!RE_GMAIL.test(v.correo.trim())) e.correo = 'Ingresa un correo de Gmail (ej. nombre@gmail.com).';
  if (!v.nombre.trim()) e.nombre = 'Ingresa tu nombre.';
  else if (!RE_NOMBRE.test(v.nombre.trim())) e.nombre = 'Solo un nombre, sin espacios, números ni símbolos.';
  else if (existeUsuario(v.nombre)) e.nombre = 'Ese nombre ya está registrado.';
  if (!RE_APELLIDO.test(v.apellidoPaterno.trim())) e.apellidoPaterno = 'Ingresa tu apellido paterno (solo letras).';
  if (!RE_APELLIDO.test(v.apellidoMaterno.trim())) e.apellidoMaterno = 'Ingresa tu apellido materno (solo letras).';
  if (v.clave.length < 6) e.clave = 'La contraseña debe tener al menos 6 caracteres.';
  return e;
}

