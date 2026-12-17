// Módulo 4 · Cálculo y algoritmo de cruce.
// Busca los momentos en que TODAS las personas incluidas están libres a la vez.
// Versión local para que la interfaz funcione sola. Se puede reemplazar por una llamada al back-end
// manteniendo la misma forma de salida: [{ dia, inicio, fin, personas }]
import { aMin, aHora } from '../utils/tiempo';

export function calcularCruce(participantes, bloques, parametros) {
  // Solo cuentan las personas incluidas en la programación.
  const activos = participantes.filter((p) => p.incluido);
  if (activos.length === 0) return [];

  const ids = new Set(activos.map((p) => p.id));
  const ini = aMin(parametros.inicio);
  const fin = aMin(parametros.fin);
  const resultado = [];

  parametros.dias.forEach((dia) => {
    // 1) Juntar los horarios OCUPADOS de cualquiera del grupo ese día (sin importar el estado).
    const ocupados = bloques
      .filter((x) => ids.has(x.participanteId) && x.dia === dia)
      .map((x) => [Math.max(aMin(x.inicio), ini), Math.min(aMin(x.fin), fin)])
      .filter(([a, z]) => z > a)
      .sort((x, y) => x[0] - y[0]);

    // 2) Los huecos entre ocupados son los momentos en que nadie del grupo trabaja.
    let cursor = ini;
    const libres = [];
    ocupados.forEach(([a, z]) => {
      if (a > cursor) libres.push([cursor, a]);
      cursor = Math.max(cursor, z);
    });
    if (fin > cursor) libres.push([cursor, fin]);

    // 3) Solo se quedan los huecos que duran al menos la duración mínima pedida.
    libres
      .filter(([a, z]) => z - a >= parametros.duracionMin)
      .forEach(([a, z]) => resultado.push({ dia, inicio: aHora(a), fin: aHora(z), personas: activos }));
  });

  return resultado;
}

