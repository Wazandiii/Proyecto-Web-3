import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { limpiarTelefono, validarRegistro } from '../../models/validaciones';

const VACIO = { telefono: '', correo: '', nombre: '', apellidoPaterno: '', apellidoMaterno: '', clave: '' };

export default function RegistroPage() {
  const { usuario, registrarUsuario } = useAuth();
  const navigate = useNavigate();
  const [v, setV] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [ver, setVer] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState('');

  if (usuario) return <Navigate to="/horarios" replace />;

  const cambiar = (campo) => (e) => {
    setV((prev) => ({ ...prev, [campo]: e.target.value }));
    setErrores((prev) => ({ ...prev, [campo]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    // Aquí solo se revisa el formato; que el nombre no esté repetido lo confirma el servidor.
    const err = validarRegistro(v, () => false);
    setErrores(err);
    if (Object.keys(err).length) return;

    const nombre = v.nombre.trim();
    setEnviando(true);
    const r = await registrarUsuario({
      nombre,
      clave: v.clave,
      apellidoPaterno: v.apellidoPaterno.trim(),
      apellidoMaterno: v.apellidoMaterno.trim(),
      telefono: limpiarTelefono(v.telefono),
      correo: v.correo.trim().toLowerCase(),
    });
    setEnviando(false);
    if (!r.ok) {
      setErrores(r.errores);
      if (!Object.keys(r.errores).length) setErrorGeneral(r.error);
      return;
    }
    navigate('/login', { replace: true, state: { registrado: nombre } });
  };

  const campo = (id, etiqueta, props = {}) => (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{etiqueta}</label>
      <input id={id} className={`form-control ${errores[id] ? 'is-invalid' : ''}`} value={v[id]} onChange={cambiar(id)} {...props} />
      {errores[id] && <div className="invalid-feedback">{errores[id]}</div>}
    </div>
  );

  return (
    <div className="login-shell">
      <div className="login-aside">
        <span className="brand-name">Garden Wall</span>
        <p>Los turnos de la cafetería, ordenados y sin cruces.</p>
      </div>

      <div className="login-main">
        <form className="login-form" onSubmit={enviar} noValidate>
          <h1 className="page-title">Crear cuenta</h1>
          {errorGeneral && <div className="alert alert-danger py-2" role="alert">{errorGeneral}</div>}

          {campo('nombre', 'Nombre', { autoComplete: 'given-name', placeholder: 'Un solo nombre' })}
          <div className="row g-3">
            <div className="col-sm-6">{campo('apellidoPaterno', 'Apellido paterno', { autoComplete: 'family-name' })}</div>
            <div className="col-sm-6">{campo('apellidoMaterno', 'Apellido materno', { autoComplete: 'off' })}</div>
          </div>
          {campo('telefono', 'Número telefónico', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: 'Ej. 70012345' })}
          {campo('correo', 'Gmail', { type: 'email', autoComplete: 'email', placeholder: 'nombre@gmail.com' })}

          <label htmlFor="clave" className="form-label">Contraseña</label>
          <div className="input-group mb-1 has-validation">
            <input id="clave" type={ver ? 'text' : 'password'} className={`form-control ${errores.clave ? 'is-invalid' : ''}`} autoComplete="new-password" value={v.clave} onChange={cambiar('clave')} />
            <button type="button" className="btn btn-outline-primary" aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVer(!ver)}>
              <i className={`bi ${ver ? 'bi-eye-slash' : 'bi-eye'}`} />
            </button>
            {errores.clave && <div className="invalid-feedback">{errores.clave}</div>}
          </div>
          <div className="mb-4" />

          <button type="submit" className="btn btn-primary w-100" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrarme'}</button>
          <p className="text-center mt-3 mb-0 small">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
