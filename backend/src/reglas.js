// Reglas de validación de los datos que llegan desde el frontend.
// Si algo no cumple, se lanza un ErrorApi (400) con un mensaje claro.
import { ErrorApi } from './errores.js';
import { aMin } from '../../src/utils/tiempo.js';

// Formato de hora válido: "HH:MM" de 00:00 a 23:59.
const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// Valida un rango de horario (día, inicio y fin) que manda el cliente.
export function leerRango(cuerpo) {
  const rango = { dia: Number(cuerpo?.dia), inicio: cuerpo?.inicio, fin: cuerpo?.fin };
  if (!Number.isInteger(rango.dia) || rango.dia < 0 || rango.dia > 6) throw new ErrorApi(400, 'El día no es válido.');
  if (!RE_HORA.test(rango.inicio ?? '') || !RE_HORA.test(rango.fin ?? '')) throw new ErrorApi(400, 'Las horas deben tener el formato HH:MM.');
  if (aMin(rango.fin) <= aMin(rango.inicio)) throw new ErrorApi(400, 'La hora final debe ser posterior a la inicial.');
  return rango;
}

// Valida la configuración de Parámetros. `actual` son los valores guardados; se mezclan con los nuevos.
export function leerParametros(cuerpo, actual) {
  const p = { ...actual, ...cuerpo };
  if (!RE_HORA.test(p.inicio ?? '') || !RE_HORA.test(p.fin ?? '')) throw new ErrorApi(400, 'Las horas deben tener el formato HH:MM.');
  if (!Array.isArray(p.dias) || p.dias.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) throw new ErrorApi(400, 'Los días no son válidos.');
  p.dias = [...new Set(p.dias)]; // quita días repetidos
  if (!Number.isInteger(p.duracionMin) || p.duracionMin < 5 || p.duracionMin > 720) throw new ErrorApi(400, 'La duración mínima no es válida.');
  return { inicio: p.inicio, fin: p.fin, dias: p.dias, duracionMin: p.duracionMin };
}

// ¿El rango pedido cabe dentro de alguna franja libre? (la franja debe cubrirlo completo)
export const cabeEnLibre = (libres, { dia, inicio, fin }) =>
  libres.some((l) => l.dia === dia && aMin(l.inicio) <= aMin(inicio) && aMin(l.fin) >= aMin(fin));

// Convierte un id a número entero positivo; si no lo es, error 400.
export const idValido = (valor) => {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) throw new ErrorApi(400, 'Identificador no válido.');
  return n;
};

