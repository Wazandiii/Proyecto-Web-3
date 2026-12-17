// Reglas del registro (nombre, apellidos, teléfono, Gmail y contraseña). Se usan en el formulario y
// deben repetirse en el servidor cuando exista.
const LETRAS = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const RE_NOMBRE = new RegExp(`^[${LETRAS}]+$`); // un solo nombre, sin espacios
const RE_APELLIDO = new RegExp(`^[${LETRAS}]+(?:[ '-][${LETRAS}]+)*$`);
const RE_TELEFONO = /^\+?\d{7,15}$/;
const RE_GMAIL = /^[a-z0-9._%+-]+@gmail\.com$/i;

export const limpiarTelefono = (t) => t.replace(/[\s-]/g, '');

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
