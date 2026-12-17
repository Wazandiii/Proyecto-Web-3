import { ESTADOS } from '../../data/estados';

export default function LeyendaEstados() {
  return (
    <ul className="leyenda" aria-label="Estados de un horario">
      {Object.entries(ESTADOS).map(([id, e]) => (
        <li key={id} title={e.ayuda}>
          <span className={`sw sw-${id}`} />
          {e.texto}
        </li>
      ))}
    </ul>
  );
}
