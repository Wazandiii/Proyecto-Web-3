// Datos de ejemplo (demostración) usados por el frontend y por el backend como valores iniciales.
// Lista de colores que se asignan a cada nuevo empleado, en orden.
export const COLORES = ['#7A5640', '#C8A27C', '#3E6B5A', '#B5543C', '#5B6C8F', '#8C7A2E', '#A66F8A', '#1B1512'];

// Vuelve a exportar DIAS para que las pantallas puedan importarlo desde un solo lugar.
export { DIAS } from '../models/dias.js';

// Un aviso de ejemplo para la persona con id 4.
export const avisosIniciales = [
  { id: 1, participanteId: 4, texto: 'El administrador cambió tu horario de Jueves 10:00–12:00 a Jueves 09:00–11:00.', visto: false },
];

// Configuración inicial: horario de 8:00 a 20:00, de lunes a viernes, turnos mínimos de 60 minutos.
export const parametrosIniciales = {
  inicio: '08:00',
  fin: '20:00',
  dias: [1, 2, 3, 4, 5],
  duracionMin: 60,
};

