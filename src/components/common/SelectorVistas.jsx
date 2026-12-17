// Pestañas para cambiar de vista (por ejemplo "Libres", "Esperando", "Trabajando").
// `contador` en cada vista muestra cuántos elementos tiene pendientes.
export default function SelectorVistas({ vistas, activa, onCambiar }) {
  return (
    <div className="selector-vistas" role="tablist" aria-label="Vistas de horarios">
      {vistas.map((v) => (
        <button key={v.id} type="button" role="tab" aria-selected={v.id === activa}
          className={`vista-btn ${v.id === activa ? 'is-active' : ''}`} onClick={() => onCambiar(v.id)}>
          <i className={`bi ${v.icono}`} />
          {v.texto}
          {v.contador > 0 && <span className="chip-count" title="En espera">{v.contador}</span>}
        </button>
      ))}
    </div>
  );
}

