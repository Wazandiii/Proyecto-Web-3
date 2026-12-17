// Herramientas para trabajar con horas. Las horas se manejan como texto "HH:MM" (ej. "08:30")
// y, para hacer cuentas, se convierten a minutos desde la medianoche (ej. "08:30" -> 510).

// "08:30" -> 510 (minutos desde las 00:00)
export const aMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// 510 -> "08:30" (lo contrario de aMin)
export const aHora = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Hora de un objeto Date del navegador -> "HH:MM"
export const horaDeFecha = (fecha) =>
  `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;

// Minutos -> texto legible: 45 -> "45 min", 120 -> "2 h", 150 -> "2 h 30 min"
export const textoDuracion = (min) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

