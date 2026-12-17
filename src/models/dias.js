// 0 = domingo ... 6 = sábado (igual que Date.getDay y FullCalendar)
export const DIAS = [
  { id: 1, corto: 'Lun', largo: 'Lunes' },
  { id: 2, corto: 'Mar', largo: 'Martes' },
  { id: 3, corto: 'Mié', largo: 'Miércoles' },
  { id: 4, corto: 'Jue', largo: 'Jueves' },
  { id: 5, corto: 'Vie', largo: 'Viernes' },
  { id: 6, corto: 'Sáb', largo: 'Sábado' },
  { id: 0, corto: 'Dom', largo: 'Domingo' },
];

export const describir = ({ dia, inicio, fin }) =>
  `${DIAS.find((d) => d.id === dia).largo} ${inicio}–${fin}`;
