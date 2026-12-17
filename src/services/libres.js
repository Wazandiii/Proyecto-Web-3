// Franjas Libres: dentro del rango y los días de Parámetros, lo que ninguna persona ocupa
// (cuenta cualquier bloque, esté Esperando o Trabajando) y que dura al menos la duración mínima.
// Forma de salida: [{ dia, inicio, fin }]. Se puede reemplazar por el back-end.
import { aMin, aHora } from '../utils/tiempo.js';

export function calcularLibres(bloques, parametros) {
  const ini = aMin(parametros.inicio);
  const fin = aMin(parametros.fin);
  if (fin <= ini) return [];
  const resultado = [];

  parametros.dias.forEach((dia) => {
    const ocupados = bloques
      .filter((b) => b.dia === dia)
      .map((b) => [Math.max(aMin(b.inicio), ini), Math.min(aMin(b.fin), fin)])
      .filter(([a, z]) => z > a)
      .sort((x, y) => x[0] - y[0]);

    let cursor = ini;
    const huecos = [];
    ocupados.forEach(([a, z]) => {
      if (a > cursor) huecos.push([cursor, a]);
      cursor = Math.max(cursor, z);
    });
    if (fin > cursor) huecos.push([cursor, fin]);

    huecos
      .filter(([a, z]) => z - a >= parametros.duracionMin)
      .forEach(([a, z]) => resultado.push({ dia, inicio: aHora(a), fin: aHora(z) }));
  });

  return resultado;
}
