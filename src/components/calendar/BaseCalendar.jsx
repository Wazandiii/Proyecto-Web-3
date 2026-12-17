// Calendario base (FullCalendar) configurado como una semana tipo de lunes a domingo.
// Lo usan las pantallas de horarios; cada una le pasa sus propios eventos y comportamientos.
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';        // vista de columnas por hora
import interactionPlugin from '@fullcalendar/interaction';  // permite arrastrar y seleccionar
import esLocale from '@fullcalendar/core/locales/es';       // textos en español

// Semana tipo: la hora y el día importan, la fecha no.
// `...props` deja pasar cualquier otra opción de FullCalendar (por ejemplo, funciones para arrastrar).
export default function BaseCalendar({ events, slotMinTime = '06:00:00', slotMaxTime = '22:00:00', ...props }) {
  return (
    <FullCalendar
      plugins={[timeGridPlugin, interactionPlugin]}
      locale={esLocale}
      initialView="timeGridWeek"          // empieza en vista de semana
      headerToolbar={false}               // sin barra de botones (la pantalla la controla)
      allDaySlot={false}                  // sin franja de "todo el día"
      firstDay={1}                        // la semana empieza en lunes
      dayHeaderFormat={{ weekday: 'long' }}
      slotMinTime={slotMinTime}           // primera hora visible
      slotMaxTime={slotMaxTime}           // última hora visible
      slotDuration="00:30:00"             // cada fila es media hora
      slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
      eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
      expandRows
      height="auto"
      events={events}
      {...props}
    />
  );
}

