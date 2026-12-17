// Ficha de consulta para el administrador: muestra los datos de contacto de un empleado.
// Nunca muestra la contraseña. Los teléfonos y correos son enlaces que abren la app correspondiente.
export default function DatosUsuario({ cuenta }) {
  // Un participante puede no tener cuenta de acceso (caso raro, ej. si se creó solo por el administrador).
  if (!cuenta) return <p className="text-muted small mb-0">Este participante no tiene cuenta de acceso.</p>;

  const completo = [cuenta.nombre, cuenta.apellidoPaterno, cuenta.apellidoMaterno].filter(Boolean).join(' ');
  // Lista de filas a mostrar. `enlace` convierte el dato en un link (tel: o mailto:) si tiene valor.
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
          {/* Si el dato está vacío, se muestra "No registrado" en gris. */}
          <dd>{f.valor ? (f.enlace ? <a href={f.enlace}>{f.valor}</a> : f.valor) : <span className="text-muted">No registrado</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

