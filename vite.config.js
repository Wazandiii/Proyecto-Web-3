// Configuración de Vite (la herramienta que arranca el frontend con `npm run dev`).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En desarrollo, las llamadas a /api van al backend (carpeta backend/, puerto 3001).
// Así el frontend (puerto 5173) puede hablar con la API sin problemas de CORS.
export default defineConfig({
  plugins: [react()], // permite escribir componentes React con JSX
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
});

