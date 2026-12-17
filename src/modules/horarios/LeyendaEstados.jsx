// Leyenda de colores: muestra qué significa cada estado (Esperando, Trabajando...) con su cuadrito de color.
import { ESTADOS } from '../../data/estados';

export default function LeyendaEstados() {
  return (
    <ul className="leyenda" aria-label="Estados de un horario">
      {Object.entries(ESTADOS).map(([id, e]) => (
        // `title` muestra la explicación al pasar el mouse.
        <li key={id} title={e.ayuda}>
          <span className={`sw sw-${id}`} />
          {e.texto}
        </li>
      ))}
    </ul>
  );
}

