// Etiqueta de color que muestra el estado de un horario (Esperando, Trabajando...).
import { ESTADOS } from '../../data/estados';

export default function EstadoBadge({ estado }) {
  // La clase CSS cambia según el estado (estado-esperando, estado-trabajando...), para darle color.
  return <span className={`estado-badge estado-${estado}`}>{ESTADOS[estado].texto}</span>;
}

