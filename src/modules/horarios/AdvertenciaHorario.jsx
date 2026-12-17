// Ventana emergente (modal) de advertencia, por ejemplo "Este horario no está disponible".
// Se cierra con la tecla Escape, con clic fuera de la ventana o con el botón "Entendido".
import { useEffect, useRef } from 'react';

export default function AdvertenciaHorario({ advertencia, onCerrar }) {
  const boton = useRef(null);

  // Cuando aparece la advertencia: pone el foco en el botón (para teclado) y escucha la tecla Escape.
  useEffect(() => {
    if (!advertencia) return undefined;
    boton.current?.focus();
    const alPulsar = (e) => { if (e.key === 'Escape') onCerrar(); };
    document.addEventListener('keydown', alPulsar);
    // La función que devuelve useEffect limpia el listener al cerrar la ventana.
    return () => document.removeEventListener('keydown', alPulsar);
  }, [advertencia]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!advertencia) return null; // si no hay advertencia, no se dibuja nada

  return (
    <>
      {/* Fondo oscuro detrás de la ventana. */}
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="advertencia-titulo"
        onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }} // clic en el fondo cierra
      >
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content">
            <div className="modal-body text-center p-4">
              <i className="bi bi-exclamation-triangle-fill advertencia-icono" aria-hidden="true" />
              <h2 id="advertencia-titulo" className="h5 mt-2">{advertencia.texto}</h2>
              {advertencia.detalle && <p className="text-muted small mb-4">{advertencia.detalle}</p>}
              <button ref={boton} type="button" className="btn btn-primary px-4" onClick={onCerrar}>Entendido</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

