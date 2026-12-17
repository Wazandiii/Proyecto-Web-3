// Calcula las "franjas libres": los huecos de la semana en los que todavía se puede pedir un turno.
// Un hueco es libre si ninguna persona lo ocupa (da igual si el bloque está en espera o confirmado),
// cae dentro del rango de Parámetros y dura al menos la duración mínima.
// Forma de salida: [{ dia, inicio, fin }]. Se puede reemplazar por el back-end.
import { aMin, aHora } from '../utils/tiempo.js';

export function calcularLibres(bloques, parametros) {
  const ini = aMin(parametros.inicio);   // hora de inicio del día laboral, en minutos
  const fin = aMin(parametros.fin);      // hora de cierre, en minutos
  if (fin <= ini) return [];
  const resultado = [];

  // Se revisa cada día de trabajo por separado.
  parametros.dias.forEach((dia) => {
    // 1) Bloques ocupados de ese día, recortados al rango permitido y ordenados por hora de inicio.
    const ocupados = bloques
      .filter((b) => b.dia === dia)
      .map((b) => [Math.max(aMin(b.inicio), ini), Math.min(aMin(b.fin), fin)])
      .filter(([a, z]) => z > a)
      .sort((x, y) => x[0] - y[0]);

    // 2) Recorrer el día: lo que queda entre dos ocupados (o antes/después) es un hueco.
    let cursor = ini;
    const huecos = [];
    ocupados.forEach(([a, z]) => {
      if (a > cursor) huecos.push([cursor, a]);
      cursor = Math.max(cursor, z);
    });
    if (fin > cursor) huecos.push([cursor, fin]);

    // 3) Conservar solo los huecos que duran al menos la duración mínima.
    huecos
      .filter(([a, z]) => z - a >= parametros.duracionMin)
      .forEach(([a, z]) => resultado.push({ dia, inicio: aHora(a), fin: aHora(z) }));
  });

  return resultado;
}

