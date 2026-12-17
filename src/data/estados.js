// Textos de cada estado. Nota: "libre" no se guarda en la base de datos;
// es cualquier franja que nadie ocupa (ver services/libres.js).
export const ESTADOS = {
  libre: { texto: 'Libre', ayuda: 'Nadie la ocupa: puedes postular' },
  esperando: { texto: 'Esperando', ayuda: 'Pendiente de confirmación del administrador' },
  trabajando: { texto: 'Trabajando', ayuda: 'Horario confirmado' },
};

