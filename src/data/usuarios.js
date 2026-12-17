// Datos de ejemplo (demostración) de personas y horarios. Los usa el archivo de pruebas (tests/modelos.test.mjs).
// Cada usuario lleva su vector `horarios`; el calendario se dibuja desde ahí.
// Solo demostración: en el sistema real las contraseñas las valida el back-end.
import { Usuario } from '../models/Usuario.js';

// Atajo para escribir un horario de ejemplo en una sola línea.
// Parámetros: id, día (0-6), hora inicio, hora fin, estado (por defecto "trabajando") y cambio (opcional).
const h = (id, dia, inicio, fin, estado = 'trabajando', cambio = null) => ({ id, dia, inicio, fin, estado, cambio });

export const usuariosIniciales = [
  // Administrador
  new Usuario({ id: 1, usuario: 'Admin', clave: '123456', rol: 'admin', nombre: 'Admin' }),
  // Empleados de ejemplo, cada uno con varios horarios (algunos en espera, uno modificado por el admin)
  new Usuario({
    id: 2, usuario: 'camila', clave: '1234', nombre: 'Camila', apellidoPaterno: 'Ríos', apellidoMaterno: 'Soto',
    telefono: '70000002', correo: 'camila@gmail.com', color: '#7A5640',
    horarios: [
      h(1, 1, '08:00', '12:00'), h(2, 2, '08:00', '10:00'), h(3, 3, '14:00', '18:00', 'esperando'),
      h(4, 4, '08:00', '12:00'), h(5, 5, '08:00', '11:00', 'esperando'),
    ],
  }),
  new Usuario({
    id: 3, usuario: 'mateo', clave: '1234', nombre: 'Mateo', apellidoPaterno: 'Vargas', apellidoMaterno: 'Luna',
    telefono: '70000003', correo: 'mateo@gmail.com', color: '#3E6B5A',
    horarios: [
      h(6, 1, '12:00', '14:00'), h(7, 2, '10:00', '13:00'), h(8, 3, '08:00', '12:00'),
      h(9, 4, '14:00', '17:00'), h(10, 5, '12:00', '15:00', 'esperando'),
    ],
  }),
  new Usuario({
    id: 4, usuario: 'lucia', clave: '1234', nombre: 'Lucía', apellidoPaterno: 'Mamani', apellidoMaterno: 'Quispe',
    telefono: '70000004', correo: 'lucia@gmail.com', color: '#B5543C',
    horarios: [
      h(11, 1, '08:00', '10:00'), h(12, 2, '15:00', '18:00'), h(13, 3, '12:00', '14:00'),
      // Este horario fue movido por el administrador: se guarda el horario original.
      h(14, 4, '09:00', '11:00', 'trabajando', { tipo: 'editado', original: { dia: 4, inicio: '10:00', fin: '12:00' } }),
      h(15, 5, '16:00', '19:00', 'esperando'),
    ],
  }),
  // Diego está excluido de la programación (incluido: false), por eso no tiene horarios.
  new Usuario({
    id: 5, usuario: 'diego', clave: '1234', nombre: 'Diego', apellidoPaterno: 'Flores', apellidoMaterno: 'Rojas',
    telefono: '70000005', correo: 'diego@gmail.com', color: '#5B6C8F', incluido: false,
  }),
  new Usuario({
    id: 6, usuario: 'Juan', clave: '654321', nombre: 'Juan', apellidoPaterno: 'Pérez', apellidoMaterno: 'Gómez',
    telefono: '70000001', correo: 'juan@gmail.com', color: '#8C7A2E',
    horarios: [h(16, 1, '14:00', '18:00'), h(17, 3, '09:00', '12:00'), h(18, 5, '13:00', '16:00', 'esperando')],
  }),
];
