// Punto de entrada del frontend: Vite carga este archivo primero y "monta" la aplicación en el <div id="root"> del index.html.
import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';   // estilos base de Bootstrap (cuadrículas, botones, alertas...)
import 'bootstrap-icons/font/bootstrap-icons.css'; // iconos (bi-calendar-week, bi-people...)
import './styles/theme.css';                      // estilos propios de Garden Wall (colores, layout)
import App from './App';

// StrictMode ayuda a detectar problemas en desarrollo (ejecuta algunas funciones dos veces a propósito).
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

