import { DIAS } from '../data/mock';
import { aMin } from './tiempo';

// Semana de referencia (lunes 1 a domingo 7 de enero de 2024) para dibujar bloques semanales.
export const aFecha = (dia, hhmm) => `2024-01-0${dia === 0 ? 7 : dia}T${hhmm}:00`;

export { describir } from '../models/dias.js';

export const hayCruce = (bloques, participanteId, dia, inicio, fin, ignorarId = null) =>
  bloques.some(
    (x) =>
      x.participanteId === participanteId &&
      x.dia === dia &&
      x.id !== ignorarId &&
      aMin(inicio) < aMin(x.fin) &&
      aMin(fin) > aMin(x.inicio)
  );

export const ordenBloques = (lista) =>
  [...lista].sort(
    (a, z) =>
      DIAS.findIndex((d) => d.id === a.dia) - DIAS.findIndex((d) => d.id === z.dia) ||
      aMin(a.inicio) - aMin(z.inicio)
  );

export const colorTexto = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const luz = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return luz > 150 ? '#1b1512' : '#ffffff';
};

export const minutosDe = (lista) => lista.reduce((suma, x) => suma + aMin(x.fin) - aMin(x.inicio), 0);

// Horas semanales por persona (cuentan los horarios confirmados y los solicitados).
export const HORAS_MIN = 16;
export const HORAS_MAX = 24;
export const minutosSemana = (bloques, participanteId, ignorarId = null) =>
  minutosDe(bloques.filter((b) => b.participanteId === participanteId && b.id !== ignorarId));

// Primer bloque de la persona, con ese estado, que se cruza con el rango (o undefined).
export const cruceConEstado = (bloques, participanteId, { dia, inicio, fin }, estado) =>
  bloques.find(
    (x) =>
      x.participanteId === participanteId &&
      x.estado === estado &&
      x.dia === dia &&
      aMin(inicio) < aMin(x.fin) &&
      aMin(fin) > aMin(x.inicio)
  );

// ¿El rango completo cabe dentro de una franja libre?
export const cabeEnLibre = (libres, { dia, inicio, fin }) =>
  libres.some((l) => l.dia === dia && aMin(l.inicio) <= aMin(inicio) && aMin(l.fin) >= aMin(fin));
