// Calendario de horarios. Dibuja los bloques de cada persona con su color, las franjas libres en el fondo,
// y permite crear, mover o seleccionar bloques según los callbacks que reciba.
import BaseCalendar from '../../components/calendar/BaseCalendar';
import { ESTADOS } from '../../data/estados';
import { aFecha, colorTexto } from '../../utils/horarios';
import { horaDeFecha } from '../../utils/tiempo';

// Dibuja el calendario a partir del vector `horarios` de cada usuario que recibe. Con `libres` resalta las franjas Libres de fondo.
// Con onCrear se puede arrastrar en cualquier parte; quien recibe el rango decide si es válido.
// Cada capacidad se activa con su callback: onCrear, onMover (mover y estirar), onSeleccionar (clic).
export default function CalendarioHorario({ usuarios, libres, seleccionId, onSeleccionar, onCrear, onMover }) {
  // Franjas libres: se dibujan como fondo (display: 'background'), no como bloques que se pueden tocar.
  const fondoLibre = (libres ?? []).map((l, i) => ({
    id: `libre-${i}`,
    title: 'Libre',
    start: aFecha(l.dia, l.inicio),
    end: aFecha(l.dia, l.fin),
    display: 'background',
    classNames: ['franja-libre'],
    extendedProps: { libre: true },
  }));

  // Un evento por cada horario de cada persona, con su color y su estado (esperando/trabajando).
  const eventos = usuarios.flatMap((u) =>
    u.horarios.map((h) => ({
      id: String(h.id),
      title: u.nombre,
      start: aFecha(h.dia, h.inicio),
      end: aFecha(h.dia, h.fin),
      backgroundColor: u.color,
      borderColor: u.color,
      textColor: colorTexto(u.color),                              // texto blanco o negro según el fondo
      classNames: [`bloque-${h.estado}`, h.id === seleccionId && 'bloque-sel'].filter(Boolean), // resalta el seleccionado
      extendedProps: { estado: h.estado, cambio: h.cambio, color: u.color },
    }))
  );

  // Convierte fechas del calendario en { dia, inicio, fin }. Si cruza la medianoche, devuelve null (no válido).
  const rango = (inicio, fin) => {
    if (inicio.toDateString() !== fin.toDateString() && horaDeFecha(fin) !== '00:00') return null;
    return { dia: inicio.getDay(), inicio: horaDeFecha(inicio), fin: horaDeFecha(fin) === '00:00' ? '23:59' : horaDeFecha(fin) };
  };

  // Al arrastrar una selección vacía en el calendario, se pide crear un horario con ese rango.
  const alSeleccionar = (info) => {
    const r = rango(info.start, info.end);
    if (r) onCrear(r);
    info.view.calendar.unselect(); // quita el recuadro de selección
  };

  // Al mover o estirar un bloque: si no es válido o el servidor lo rechaza, se devuelve a su lugar (revert).
  const alMover = (info) => {
    const r = info.event.end && rango(info.event.start, info.event.end);
    if (!r || !onMover(Number(info.event.id), r)) info.revert();
  };

  // Cómo se ve el contenido de cada bloque en el calendario.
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
      initialDate="2024-01-01"          // semana de referencia (lunes)
      slotEventOverlap={false}          // los bloques no se superponen visualmente
      selectable={Boolean(onCrear)}     // solo se puede seleccionar si hay onCrear
      selectMirror
      select={alSeleccionar}
      editable={Boolean(onMover)}       // solo se puede mover si hay onMover
      eventDrop={alMover}
      eventResize={alMover}
      eventClick={onSeleccionar ? (info) => onSeleccionar(Number(info.event.id)) : undefined}
      eventContent={contenido}
      eventDidMount={(info) => {
        // Pasa el color a una variable CSS (--c) para que el estilo lo pueda usar.
        const { color } = info.event.extendedProps;
        if (color) info.el.style.setProperty('--c', color);
      }}
    />
  );
}

