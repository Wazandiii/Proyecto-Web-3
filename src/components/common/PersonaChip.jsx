// "Pastilla" con el nombre de una persona, su color y, si hay, un contador de solicitudes en espera.
// Si recibe onClick se vuelve un botón seleccionable (con `activo` marca si está elegido).
export default function PersonaChip({ nombre, color, activo = false, onClick, contador = 0 }) {
  const contenido = (
    <>
      <span className="dot" style={{ background: color }} />
      {nombre}
      {contador > 0 && <span className="chip-count" title="Solicitudes en espera">{contador}</span>}
    </>
  );
  // Sin onClick: solo se muestra (no es un botón).
  if (!onClick) return <span className="persona-chip">{contenido}</span>;
  return (
    <button type="button" className={`persona-chip persona-chip-btn ${activo ? 'is-active' : ''}`} onClick={onClick}>
      {contenido}
    </button>
  );
}

