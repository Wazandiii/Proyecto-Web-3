// Error propio de la API. Lleva un código HTTP (400, 401, 404, 409...), un mensaje para el usuario
// y, opcionalmente, un objeto con errores por campo (ej. { telefono: "..." }).
export class ErrorApi extends Error {
  constructor(estado, mensaje, errores) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

