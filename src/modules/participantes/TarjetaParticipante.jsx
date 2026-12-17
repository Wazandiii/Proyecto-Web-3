// Tarjeta de un participante: avatar con inicial, interruptor para incluirlo o excluirlo,
// botón para ver sus datos y color, y botón para eliminarlo.
import { useState } from 'react';
import DatosUsuario from '../../components/common/DatosUsuario';
import SelectorColor from '../../components/common/SelectorColor';

export default function TarjetaParticipante({ participante, cuenta, totalBloques, onAlternar, onEliminar, onColor }) {
  const { id, nombre, color, incluido } = participante;
  const [abierto, setAbierto] = useState(false); // si el panel de datos está desplegado
  const usuario = cuenta?.usuario;
  return (
    // La clase is-off atenúa la tarjeta cuando el empleado está excluido.
    <li className={`participante ${incluido ? '' : 'is-off'}`}>
      {/* Avatar: círculo de color con la inicial del nombre. */}
      <span className="avatar" style={{ background: color }}>{nombre.charAt(0).toUpperCase()}</span>
      <div className="flex-grow-1">
        <div className="fw-semibold">{nombre}</div>
        <small className="text-muted">
          {usuario ? `@${usuario} · ` : ''}{totalBloques === 0 ? 'Sin horarios' : `${totalBloques} horarios`}
        </small>
      </div>
      <button type="button" className="btn btn-sm btn-outline-primary" aria-expanded={abierto} aria-controls={`datos-${id}`} onClick={() => setAbierto(!abierto)}>
        <i className={`bi ${abierto ? 'bi-chevron-up' : 'bi-person-vcard'} me-1`} />{abierto ? 'Ocultar' : 'Ver datos'}
      </button>
      {/* Interruptor: incluir o excluir a la persona de la búsqueda de coincidencias. */}
      <div className="form-check form-switch mb-0">
        <input className="form-check-input" type="checkbox" role="switch" id={`inc-${id}`} checked={incluido} onChange={() => onAlternar(id)} />
        <label className="form-check-label small" htmlFor={`inc-${id}`}>{incluido ? 'Incluido' : 'Excluido'}</label>
      </div>
      <button type="button" className="btn btn-sm btn-icon" aria-label={`Eliminar a ${nombre}`} onClick={() => onEliminar(id)}>
        <i className="bi bi-trash3" />
      </button>
      {/* Panel desplegable con los datos de contacto y el selector de color. */}
      {abierto && (
        <div id={`datos-${id}`} className="participante-datos">
          <DatosUsuario cuenta={cuenta} />
          <h3 className="subtitulo-panel">Color del usuario</h3>
          <SelectorColor color={color} onCambiar={(c) => onColor(id, c)} />
        </div>
      )}
    </li>
  );
}

