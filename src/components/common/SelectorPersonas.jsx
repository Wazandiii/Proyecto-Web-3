// Selector de personas. Según `multiple`, se elige una sola persona o varias (con botones Todos/Ninguno).
import PersonaChip from './PersonaChip';

// multiple=false: elige una persona. multiple=true: elige de una hasta todas.
export default function SelectorPersonas({ personas, seleccion, onCambiar, multiple = false, contadores = {}, etiqueta }) {
  // Agrega o quita a una persona de la selección (en modo único, reemplaza la selección).
  const alternar = (id) => {
    if (!multiple) return onCambiar([id]);
    onCambiar(seleccion.includes(id) ? seleccion.filter((x) => x !== id) : [...seleccion, id]);
  };

  return (
    <div className="selector-personas">
      <div className="chips-row" role="group" aria-label={etiqueta}>
        {personas.map((p) => (
          <PersonaChip key={p.id} nombre={p.nombre} color={p.color} activo={seleccion.includes(p.id)}
            contador={contadores[p.id] ?? 0} onClick={() => alternar(p.id)} />
        ))}
      </div>
      {multiple && (
        <div className="selector-acciones">
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => onCambiar(personas.map((p) => p.id))}>Todos</button>
          <button type="button" className="btn btn-link btn-sm p-0" onClick={() => onCambiar([])}>Ninguno</button>
          <small className="text-muted">{seleccion.length} de {personas.length} seleccionados</small>
        </div>
      )}
    </div>
  );
}

