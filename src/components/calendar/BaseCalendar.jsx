import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';

// Semana tipo: la hora y el día importan, la fecha no.
export default function BaseCalendar({ events, slotMinTime = '06:00:00', slotMaxTime = '22:00:00', ...props }) {
  return (
    <FullCalendar
      plugins={[timeGridPlugin, interactionPlugin]}
      locale={esLocale}
      initialView="timeGridWeek"
      headerToolbar={false}
      allDaySlot={false}
      firstDay={1}
      dayHeaderFormat={{ weekday: 'long' }}
      slotMinTime={slotMinTime}
      slotMaxTime={slotMaxTime}
      slotDuration="00:30:00"
      slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
      eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
      expandRows
      height="auto"
      events={events}
      {...props}
    />
  );
}
