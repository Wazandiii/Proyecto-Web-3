// Muestra las coincidencias (franjas en que todos están libres) como bloques en un calendario semanal.
import BaseCalendar from '../../components/calendar/BaseCalendar';

export default function CuadriculaResultados({ coincidencias, parametros }) {
  // Cada coincidencia se convierte en un evento que se repite ese día de la semana.
  const eventos = coincidencias.map((c, i) => ({
    id: String(i),
    title: 'Libres',
    daysOfWeek: [c.dia],
    startTime: c.inicio,
    endTime: c.fin,
  }));
  // Oculta los días que no fueron elegidos en Parámetros.
  const ocultos = [0, 1, 2, 3, 4, 5, 6].filter((d) => !parametros.dias.includes(d));

  return (
    <BaseCalendar
      events={eventos}
      hiddenDays={ocultos}
      slotMinTime={`${parametros.inicio}:00`}
      slotMaxTime={`${parametros.fin}:00`}
      eventColor="#7A5640"
      editable={false}     // solo lectura: los resultados no se arrastran
      selectable={false}
    />
  );
}

