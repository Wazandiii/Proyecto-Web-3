// Mensaje para cuando una lista o sección no tiene contenido todavía.
// `children` permite poner un botón debajo del mensaje.
export default function EstadoVacio({ icono = 'bi-cup-hot', titulo, texto, children }) {
  return (
    <div className="estado-vacio text-center">
      <i className={`bi ${icono}`} />
      <h2 className="h5">{titulo}</h2>
      <p className="text-muted mb-3">{texto}</p>
      {children}
    </div>
  );
}

