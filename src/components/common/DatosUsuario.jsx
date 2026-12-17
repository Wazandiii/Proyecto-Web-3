// Ficha de consulta para el administrador. No muestra la contraseña.
export default function DatosUsuario({ cuenta }) {
  if (!cuenta) return <p className="text-muted small mb-0">Este participante no tiene cuenta de acceso.</p>;

  const completo = [cuenta.nombre, cuenta.apellidoPaterno, cuenta.apellidoMaterno].filter(Boolean).join(' ');
  const filas = [
    { clave: 'Nombre completo', valor: completo || cuenta.usuario },
    { clave: 'Usuario', valor: cuenta.usuario },
    { clave: 'Apellido paterno', valor: cuenta.apellidoPaterno },
    { clave: 'Apellido materno', valor: cuenta.apellidoMaterno },
    { clave: 'Número telefónico', valor: cuenta.telefono, enlace: cuenta.telefono && `tel:${cuenta.telefono}` },
    { clave: 'Gmail', valor: cuenta.correo, enlace: cuenta.correo && `mailto:${cuenta.correo}` },
    { clave: 'Rol', valor: cuenta.rol === 'admin' ? 'Administrador' : 'Usuario' },
  ];

  return (
    <dl className="datos-usuario">
      {filas.map((f) => (
        <div key={f.clave}>
          <dt>{f.clave}</dt>
          <dd>{f.valor ? (f.enlace ? <a href={f.enlace}>{f.valor}</a> : f.valor) : <span className="text-muted">No registrado</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
