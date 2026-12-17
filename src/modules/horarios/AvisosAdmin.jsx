// Recuadro con las novedades del administrador que el empleado todavía no ha leído.
// No se dibuja si no hay avisos pendientes.
export default function AvisosAdmin({ avisos, onEntendido }) {
  if (avisos.length === 0) return null;
  return (
    <div className="avisos-admin" role="status">
      <i className="bi bi-bell" />
      <div className="flex-grow-1">
        <strong>Novedades del administrador</strong>
        <ul>
          {avisos.map((a) => <li key={a.id}>{a.texto}</li>)}
        </ul>
      </div>
      <button type="button" className="btn btn-sm btn-outline-primary align-self-start" onClick={onEntendido}>Entendido</button>
    </div>
  );
}

