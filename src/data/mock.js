export const COLORES = ['#7A5640', '#C8A27C', '#3E6B5A', '#B5543C', '#5B6C8F', '#8C7A2E', '#A66F8A', '#1B1512'];

export { DIAS } from '../models/dias.js';

export const avisosIniciales = [
  { id: 1, participanteId: 4, texto: 'El administrador cambió tu horario de Jueves 10:00–12:00 a Jueves 09:00–11:00.', visto: false },
];

export const parametrosIniciales = {
  inicio: '08:00',
  fin: '20:00',
  dias: [1, 2, 3, 4, 5],
  duracionMin: 60,
};
