import { ESTADOS } from '../../data/estados';

export default function EstadoBadge({ estado }) {
  return <span className={`estado-badge estado-${estado}`}>{ESTADOS[estado].texto}</span>;
}
