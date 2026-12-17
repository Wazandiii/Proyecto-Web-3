import BaseCalendar from '../../components/calendar/BaseCalendar';
import { ESTADOS } from '../../data/estados';
import { aFecha, colorTexto } from '../../utils/horarios';
import { horaDeFecha } from '../../utils/tiempo';

// Dibuja el calendario a partir del vector `horarios` de cada usuario que recibe. Con `libres` resalta las franjas Libres de fondo.
// Con onCrear se puede arrastrar en cualquier parte; quien recibe el rango decide si es válido.
// Cada capacidad se activa con su callback: onCrear, onMover (mover y estirar), onSeleccionar (clic).
export default function CalendarioHorario({ usuarios, libres, seleccionId, onSeleccionar, onCrear, onMover }) {
  const fondoLibre = (libres ?? []).map((l, i) => ({
    id: `libre-${i}`,
    title: 'Libre',
    start: aFecha(l.dia, l.inicio),
    end: aFecha(l.dia, l.fin),
    display: 'background',
    classNames: ['franja-libre'],
    extendedProps: { libre: true },
  }));

  const eventos = usuarios.flatMap((u) =>
    u.horarios.map((h) => ({
      id: String(h.id),
      title: u.nombre,
      start: aFecha(h.dia, h.inicio),
      end: aFecha(h.dia, h.fin),
      backgroundColor: u.color,
      borderColor: u.color,
      textColor: colorTexto(u.color),
      classNames: [`bloque-${h.estado}`, h.id === seleccionId && 'bloque-sel'].filter(Boolean),
      extendedProps: { estado: h.estado, cambio: h.cambio, color: u.color },
    }))
  );

  const rango = (inicio, fin) => {
    if (inicio.toDateString() !== fin.toDateString() && horaDeFecha(fin) !== '00:00') return null;
    return { dia: inicio.getDay(), inicio: horaDeFecha(inicio), fin: horaDeFecha(fin) === '00:00' ? '23:59' : horaDeFecha(fin) };
  };

  const alSeleccionar = (info) => {
    const r = rango(info.start, info.end);
    if (r) onCrear(r);
    info.view.calendar.unselect();
  };

  const alMover = (info) => {
    const r = info.event.end && rango(info.event.start, info.event.end);
    if (!r || !onMover(Number(info.event.id), r)) info.revert();
  };

  const contenido = (arg) => {
    const { estado, cambio, libre } = arg.event.extendedProps;
    if (libre) return <div className="libre-etiqueta">Libre</div>;
    return (
      <div className="bloque-in">
        <strong>
          {arg.event.title}
          {cambio && <i className="bi bi-pencil-fill ms-1" title="Modificado por el administrador" />}
        </strong>
        <span>{ESTADOS[estado].texto}</span>
        <span>{arg.timeText}</span>
      </div>
    );
  };

  return (
    <BaseCalendar
      events={[...fondoLibre, ...eventos]}
      initialDate="2024-01-01"
      slotEventOverlap={false}
      selectable={Boolean(onCrear)}
      selectMirror
      select={alSeleccionar}
      editable={Boolean(onMover)}
      eventDrop={alMover}
      eventResize={alMover}
      eventClick={onSeleccionar ? (info) => onSeleccionar(Number(info.event.id)) : undefined}
      eventContent={contenido}
      eventDidMount={(info) => {
        const { color } = info.event.extendedProps;
        if (color) info.el.style.setProperty('--c', color);
      }}
    />
  );
}
