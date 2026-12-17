// Encabezado de cada pantalla: título, descripción y, opcionalmente, botones a la derecha (children).
export default function PageHeader({ titulo, descripcion, children }) {
  return (
    <header className="page-header d-flex flex-wrap justify-content-between align-items-end gap-3">
      <div>
        <h1 className="page-title">{titulo}</h1>
        <p className="page-lead mb-0">{descripcion}</p>
      </div>
      {children}
    </header>
  );
}

