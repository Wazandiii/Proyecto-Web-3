import BaseCalendar from '../../components/calendar/BaseCalendar';

export default function CuadriculaResultados({ coincidencias, parametros }) {
  const eventos = coincidencias.map((c, i) => ({
    id: String(i),
    title: 'Libres',
    daysOfWeek: [c.dia],
    startTime: c.inicio,
    endTime: c.fin,
  }));
  const ocultos = [0, 1, 2, 3, 4, 5, 6].filter((d) => !parametros.dias.includes(d));

  return (
    <BaseCalendar
      events={eventos}
      hiddenDays={ocultos}
      slotMinTime={`${parametros.inicio}:00`}
      slotMaxTime={`${parametros.fin}:00`}
      eventColor="#7A5640"
      editable={false}
      selectable={false}
    />
  );
}
